import { fork } from 'node:child_process';
import { resolvePaths } from './paths.js';
import {
  MAX_PENDING_REQUESTS,
  MAX_REQUEST_BYTES,
  MAX_RESPONSE_BYTES,
  MAX_SCOPE_BYTES,
  WorkerResult,
  workerError,
} from './worker-protocol.js';

const ENTRY = new URL('./worker.js', import.meta.url);
const RESTART_DELAYS_MS = [100, 500, 2_000];
const STABLE_UPTIME_MS = 60_000;
const REQUEST_TIMEOUT_MS = 30_000;
const STARTUP_TIMEOUT_MS = 30_000;
const SHUTDOWN_TIMEOUT_MS = 2_000;
const LOG_LEVELS = new Set(['debug', 'info', 'warn', 'error']);

/** Host-side process owner and asynchronous route adapter. */
export function createSearchWorker({ logger, env = process.env, forkWorker = fork } = {}) {
  const { cacheDir, dshHome } = resolvePaths(env);
  // Do not inherit Web inspector or preload flags from either Node flag source.
  const workerEnv = Object.fromEntries(Object.entries(env).filter(([key]) => key.toUpperCase() !== 'NODE_OPTIONS'));
  workerEnv.DSH_HOME = dshHome;
  if (process.versions.electron) workerEnv.ELECTRON_RUN_AS_NODE = '1';

  let current = null;
  let restartTimer = null;
  let restarts = 0;
  let nextRequest = 0;
  let active = false;
  let disposed = false;
  let unavailable = false;
  const pending = new Map();

  function log(level, message) {
    try {
      logger?.[level]?.(message);
    } catch {
      // Logger lifetime is independent from process cleanup.
    }
  }

  function settle(id, error, result) {
    const request = pending.get(id);
    if (!request) return;
    pending.delete(id);
    clearTimeout(request.timer);
    if (error) request.reject(error);
    else request.resolve(result);
  }

  function scheduleRestart() {
    if (disposed) return;
    if (restarts >= RESTART_DELAYS_MS.length) {
      unavailable = true;
      log('error', '[conversation-search] worker restart limit reached');
      return;
    }
    restartTimer = setTimeout(() => {
      restartTimer = null;
      spawn();
    }, RESTART_DELAYS_MS[restarts]);
    restarts += 1;
    restartTimer.unref();
  }

  function retire(worker, message) {
    if (worker.closing) return;
    worker.closing = true;
    clearTimeout(worker.startupTimer);
    if (!disposed) log('warn', `[conversation-search] ${message}`);
    for (const id of pending.keys()) settle(id, workerError('internal', message));
    if (worker.child.pid && worker.child.exitCode === null && worker.child.signalCode === null) {
      worker.shutdownTimer = setTimeout(() => worker.child.kill('SIGKILL'), SHUTDOWN_TIMEOUT_MS);
      worker.shutdownTimer.unref();
    }
    if (worker.child.connected) worker.child.disconnect();
  }

  function receive(worker, reply) {
    if (worker.closing || !reply || typeof reply !== 'object') return;
    if (reply.type === 'online') {
      clearTimeout(worker.startupTimer);
      worker.onlineAt = Date.now();
    } else if (reply.type === 'log') {
      if (LOG_LEVELS.has(reply.level) && typeof reply.text === 'string') log(reply.level, reply.text);
    } else if (reply.type === 'error') {
      settle(reply.id, workerError(reply.code, reply.message));
    } else if (reply.type === 'result' && Buffer.isBuffer(reply.json) && reply.json.length <= MAX_RESPONSE_BYTES) {
      settle(reply.id, null, new WorkerResult(reply.json));
    }
  }

  function spawn() {
    let child;
    try {
      child = forkWorker(ENTRY, [], {
        env: workerEnv,
        execArgv: [],
        serialization: 'advanced',
        stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
      });
    } catch (error) {
      log('warn', `[conversation-search] could not start worker: ${error.message}`);
      scheduleRestart();
      return;
    }
    const worker = { child, onlineAt: 0, closing: false, startupTimer: null, shutdownTimer: null, closed: null };
    current = worker;
    worker.closed = new Promise((resolve) => {
      const exited = (message) => {
        if (!worker.closing) retire(worker, message);
        clearTimeout(worker.shutdownTimer);
        current = null;
        resolve();
        if (worker.onlineAt !== 0 && Date.now() - worker.onlineAt >= STABLE_UPTIME_MS) restarts = 0;
        scheduleRestart();
      };
      // With only ignored stdio and an IPC channel, Node can emit `exit`
      // without `close`. A failed spawn has no PID and emits only `error`.
      child.once('exit', (code, signal) => exited(`search worker exited (${signal ?? code})`));
      child.on('error', (error) => {
        const message = `search worker failed: ${error.message}`;
        if (child.pid) retire(worker, message);
        else exited(message);
      });
    });
    worker.startupTimer = setTimeout(() => retire(worker, 'search worker startup timed out'), STARTUP_TIMEOUT_MS);
    worker.startupTimer.unref();
    child.on('message', (reply) => receive(worker, reply));
    child.once('disconnect', () => retire(worker, 'search worker disconnected'));
    // A forgotten Host disposer must not keep the parent alive. The child
    // exits on IPC disconnect, including when the parent itself exits.
    child.unref();
    child.channel?.unref();
  }

  async function request(operation, args = []) {
    const worker = current;
    if (disposed || unavailable) throw workerError('internal', 'search worker is unavailable');
    if (!worker || worker.closing) throw workerError('indexing', 'the search index is still being built');
    if (pending.size >= MAX_PENDING_REQUESTS) throw workerError('internal', 'too many pending search requests');
    const id = ++nextRequest;
    const message = { type: 'request', id, operation, args };
    // The authorized IDs come from the Host and can exceed the client input budget.
    const maxBytes = operation === 'searchAllowed' ? MAX_REQUEST_BYTES + MAX_SCOPE_BYTES : MAX_REQUEST_BYTES;
    if (Buffer.byteLength(JSON.stringify(message)) > maxBytes) {
      throw workerError('bad-request', 'search request is too large');
    }
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => retire(worker, 'search worker did not answer in time'), REQUEST_TIMEOUT_MS);
      pending.set(id, { resolve, reject, timer });
      try {
        worker.child.send(message, (error) => {
          if (error) retire(worker, `search worker could not receive a request: ${error.message}`);
        });
      } catch (error) {
        retire(worker, `search worker could not receive a request: ${error.message}`);
      }
    });
  }

  return {
    start() {
      if (active || disposed) return;
      active = true;
      spawn();
    },
    stop() {
      disposed = true;
      clearTimeout(restartTimer);
      if (!current) return Promise.resolve();
      const worker = current;
      worker.child.ref();
      retire(worker, 'search worker stopped');
      return worker.closed;
    },
    status() {
      if (current?.onlineAt && !current.closing) return request('status');
      const building = active && !disposed && !unavailable;
      return {
        ready: false,
        building,
        sessions: 0,
        entries: 0,
        chars: 0,
        updatedAt: 0,
        progress: building ? { done: 0, total: 0 } : null,
        cacheDir,
        error: unavailable ? { code: 'build-failed', message: 'search worker is unavailable' } : null,
      };
    },
    startRebuild: () => request('rebuild'),
    search: (query, options) => request('search', [query, options]),
    searchCandidates: (query, options) => request('searchCandidates', [query, options]),
    searchAllowed: (query, options, allowedSessionIds) => request('searchAllowed', [query, options, allowedSessionIds]),
    sessionHits: (sessionId, query, options) => request('sessionHits', [sessionId, query, options]),
    message: (sessionId, seq) => request('message', [sessionId, seq]),
  };
}
