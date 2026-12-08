import { createSearchService, DEFAULT_REFRESH_INTERVAL_MS } from './service.js';
import { MAX_DIAGNOSTIC_CHARS, MAX_RESPONSE_BYTES, workerError } from './worker-protocol.js';

// Only the fork can reach this dispatcher. The Host sends parsed route DTOs
// and the worker replies with the existing public response payloads.
if (!process.connected) process.exit(0);

let sendingBytes = 0;
function send(message, bytes = 0) {
  if (!process.connected) return;
  sendingBytes += bytes;
  process.send(message, () => { sendingBytes -= bytes; });
}

const logger = Object.fromEntries(['debug', 'info', 'warn', 'error'].map((level) => [level, (message) => {
  const text = String(message).slice(0, MAX_DIAGNOSTIC_CHARS);
  const bytes = Buffer.byteLength(text);
  if (sendingBytes + bytes <= MAX_RESPONSE_BYTES) send({ type: 'log', level, text }, bytes);
}]));

const service = createSearchService({ logger });
const operations = {
  status: () => service.status(),
  search: (query, options) => service.search(query, options),
  searchCandidates: (query, options) => service.searchCandidates(query, options),
  searchAllowed: (query, options, allowedSessionIds) => {
    if (!Array.isArray(allowedSessionIds)) throw workerError('forbidden', 'search requires an authorized session scope');
    return service.search(query, options, allowedSessionIds);
  },
  sessionHits: (sessionId, query, options) => service.sessionHits(sessionId, query, options),
  message: (sessionId, seq) => service.message(sessionId, seq),
  rebuild: () => {
    runInBackground('rebuild', () => service.rebuild());
    return { started: true };
  },
};

function runInBackground(label, run) {
  run().catch((error) => logger.warn(`[conversation-search] ${label} failed: ${error.message}`));
}

async function handle({ type, id, operation, args }) {
  if (type !== 'request' || !Number.isSafeInteger(id) || !Array.isArray(args)) return;
  try {
    if (!Object.hasOwn(operations, operation)) throw workerError('bad-request', 'unknown search operation');
    const json = JSON.stringify(await operations[operation](...args));
    const bytes = Buffer.byteLength(json);
    if (bytes > MAX_RESPONSE_BYTES) throw workerError('internal', 'search response exceeds the worker size limit');
    if (sendingBytes + bytes > MAX_RESPONSE_BYTES) throw workerError('internal', 'search response queue is full');
    if (process.connected) send({ type: 'result', id, json: Buffer.from(json) }, bytes);
  } catch (error) {
    const code = typeof error?.code === 'string' ? error.code.slice(0, 64) : 'internal';
    const message = String(error?.message ?? error).slice(0, MAX_DIAGNOSTIC_CHARS);
    send({ type: 'error', id, code, message });
  }
}

const timer = setInterval(() => runInBackground('background refresh', () => service.refresh()), DEFAULT_REFRESH_INTERVAL_MS);
timer.unref();
process.on('message', handle);
process.once('disconnect', () => {
  clearInterval(timer);
  process.off('message', handle);
  // Cancel index work as soon as the child notices parent shutdown. The Host
  // separately bounds the wait for a synchronous scan or write to finish.
  void service.stop().finally(() => process.exit(0));
});
runInBackground('index start', () => service.start());
send({ type: 'online' });
