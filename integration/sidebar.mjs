import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { createConversationSearch } from '../lib/host/host-api.js';
import { createSearchWorker } from '../lib/host/worker-client.js';
import { isolate } from '../tests/isolate.mjs';

const args = process.argv.slice(2);
if (args.length !== 2 || args.some((arg) => !arg.trim())) {
  throw new Error('Usage: npm run test:sidebar -- <built-sidebar-root> <dsh-node_modules>');
}
const [sidebar, modules] = args.map((arg) => path.resolve(arg));
isolate();

function requiredFile(root, name) {
  const file = path.join(root, name);
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) throw new Error(`Missing integration dependency: ${file}`);
  return file;
}

// Expose the actual descriptor factory only inside the VM. The installed bundle stays untouched.
function sidebarTab(registry, disposed) {
  const bundle = requiredFile(sidebar, 'lib/client.js');
  const source = fs.readFileSync(bundle, 'utf8');
  const anchor = 'exports.apply = apply;';
  assert.ok(source.includes(anchor), 'Sidebar bundle changed: cannot expose builtinTabs');
  const require = createRequire(import.meta.url);
  const load = (id) => {
    if (id === '@deepseek-ai/dsh-client-ui-primitives' || id === '@deepseek-ai/dsh-client-ui-primitives/client') return {}; // No rendering in this test.
    const entry = { react: 'react/index.js', 'react/jsx-runtime': 'react/jsx-runtime.js',
      'react-dom': 'react-dom/index.js', 'react-dom/client': 'react-dom/client.js' }[id];
    assert.ok(entry, `Unexpected Sidebar import: ${id}`);
    return require(requiredFile(modules, entry));
  };
  let client;
  const window = {
    addEventListener() {}, removeEventListener() {},
    __ModuleLoader__: { load({ factory }) { client = factory(load); } },
  };
  vm.runInNewContext(source.replace(anchor, 'exports.builtinTabs = builtinTabs; exports.api = api;'), {
    window, console, URL, AbortController, TextDecoder, TextEncoder, Blob, setTimeout, clearTimeout,
    navigator: { userAgent: 'integration' },
  }, { filename: bundle });
  client.api.sidechatDispose = async (id) => disposed.resolve(id);
  const tabs = client.builtinTabs({ get: (key) => key === 'uiWorkspace' ? registry : undefined });
  const tab = tabs.find(({ id }) => id === 'sidechat');
  if (tab?.nativeKind === 'dsh-better-sidebar:sidechat') {
    // 0.35 delegates individual tabs to the official sidechat plugin. Closing
    // its hub must not archive a conversation. Exercise an explicit archive.
    assert.equal(tab.onClose, undefined);
    assert.equal(typeof tab.component, 'function');
    return id => registry.archiveSession(id, { stopActivity: true });
  }
  assert.equal(typeof tab?.onClose, 'function', 'Legacy Sidebar must register a sidechat close handler');
  return async id => {
    tab.onClose({ meta: { threadId: id } });
    assert.equal(await disposed.promise, id);
  };
}

async function ready(worker) {
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    const response = await worker.status();
    const status = response.json ? JSON.parse(response.json) : response;
    if (status.ready && !status.building) return status;
    await delay(10);
  }
  assert.fail('Search worker failed to finish indexing');
}

test('Sidebar close, workspace archive, search through EIO and recovery', { timeout: 15000 }, async (t) => {
  const entry = requiredFile(modules, '@deepseek-ai/dsh-workspace/lib/index.js');
  const { WorkspaceRegistry } = await import(pathToFileURL(entry));
  const home = process.env.DSH_HOME;
  const id = 'synthetic-child';
  const dir = path.join(home, 'sessions', '--fixture--', id);
  fs.mkdirSync(dir, { recursive: true });
  const message = (seq, text) => ({
    type: 'user/message', seq, time: seq, surfaceOp: 'append',
    data: { content: [{ type: 'text', text }], source: { kind: 'user' }, role: 'user' },
  });
  const file = path.join(dir, 'session.v4.jsonl');
  const header = { type: 'session', version: 4, id, cwd: home, createdAt: 1 };
  fs.writeFileSync(file, `${JSON.stringify(header)}\n${JSON.stringify(message(1, 'retained'))}\n`);

  // Run the real registry methods with a synthetic live session and temporary storage.
  const events = [];
  const stateFile = path.join(home, 'state.json');
  const registry = Object.assign(Object.create(WorkspaceRegistry.prototype), {
    state: { archivedSessionIds: [], pinnedSessionIds: [id] }, operationTail: Promise.resolve(),
    ctx: { get: (key) => key === 'sessions' ? new Map([[id, {}]]) : undefined, parallel: async (event) => events.push(event) },
    global: { set: async (state) => fs.writeFileSync(stateFile, JSON.stringify(state)) },
  });
  const disposed = Promise.withResolvers();
  const archive = sidebarTab(registry, disposed);
  // Only the synthetic project listing in this child can fail. IPC preserves request order.
  const fault = `
    import fs from 'node:fs';
    import path from 'node:path';
    const project = path.join(process.env.DSH_HOME, 'sessions', '--fixture--');
    const list = fs.readdirSync;
    let blocked = false;
    process.on('message', (msg) => { if (typeof msg.blocked === 'boolean') blocked = msg.blocked; });
    fs.readdirSync = (dir, options) => {
      if (blocked && dir === project) throw Object.assign(new Error('directory unavailable'), { code: 'EIO' });
      return list(dir, options);
    };
  `;
  let child;
  const worker = createSearchWorker({
    forkWorker(entry, args, options) {
      child = fork(entry, args, { ...options, execArgv: ['--import', `data:text/javascript,${encodeURIComponent(fault)}`] });
      return child;
    },
  });
  t.after(() => worker.stop());
  worker.start();
  child.ref();
  const api = createConversationSearch(worker);
  const hits = async (query) => (await api.search(query, {}, (sid) => !registry.archivedSessionIds.includes(sid))).totalSessions;
  assert.equal((await ready(worker)).sessions, 1);
  assert.equal(await hits('retained'), 1);
  await archive(id);
  assert.deepEqual(events, ['workspace/session-stop', 'workspace/session-archived']);
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile)).archivedSessionIds, [id]);
  assert.equal(await hits('retained'), 0);
  assert.equal((await api.message(id, 1)).text, 'retained');

  child.send({ blocked: true });
  fs.appendFileSync(file, `${JSON.stringify(message(2, 'recovery'))}\n`);
  await worker.startRebuild();
  assert.equal((await ready(worker)).error.code, 'partial-index');
  await registry.unarchiveSession(id);
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile)).archivedSessionIds, []);
  assert.equal(await hits('retained'), 1);
  assert.equal(await hits('recovery'), 0);
  child.send({ blocked: false });
  await worker.startRebuild();
  assert.equal((await ready(worker)).error, null);
  assert.equal(await hits('recovery'), 1);
});
