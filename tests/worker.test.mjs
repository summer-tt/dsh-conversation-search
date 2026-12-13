import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { createConversationSearch } from '../lib/host/host-api.js';
import { createRoutes, registerRoutes } from '../lib/host/routes.js';
import { createSearchWorker } from '../lib/host/worker-client.js';
import { MAX_PENDING_REQUESTS, MAX_REQUEST_BYTES, WorkerResult } from '../lib/host/worker-protocol.js';

function makeHome(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dcs-worker-test-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  return home;
}

function writeLog(home, id, text, now = Date.now()) {
  const dir = path.join(home, 'sessions', '--worker-fixtures--', id);
  fs.mkdirSync(dir, { recursive: true });
  const rows = [
    { type: 'session', version: 4, id, cwd: '/worker-fixtures', createdAt: now },
    { type: 'turn/start', seq: 0, time: now, data: { turn: 1 } },
    {
      type: 'user/message', seq: 1, time: now, surfaceOp: 'append',
      data: { content: [{ type: 'text', text }], source: { kind: 'user' }, role: 'user' },
    },
  ];
  fs.writeFileSync(path.join(dir, 'session.v4.jsonl'), `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`);
}

function unpack(value) {
  return value instanceof WorkerResult ? JSON.parse(value.json.toString('utf8')) : value;
}

async function until(check, message) {
  const deadline = Date.now() + 5_000;
  while (Date.now() < deadline) {
    const found = await check();
    if (found) return found;
    await delay(10);
  }
  assert.fail(message);
}

function createHarness(t, execArgv = []) {
  const home = makeHome(t);
  const children = [];
  const worker = createSearchWorker({
    env: { ...process.env, DSH_HOME: home, NODE_OPTIONS: '--inspect-brk=0' },
    forkWorker(entry, args, options) {
      assert.deepEqual(options.execArgv, []);
      assert.equal(options.env.NODE_OPTIONS, undefined);
      const child = fork(entry, args, { ...options, execArgv });
      children.push(child);
      return child;
    },
  });
  t.after(() => worker.stop());
  return { home, worker, children };
}

async function waitForIndex(worker) {
  return until(async () => {
    const status = unpack(await worker.status());
    return status.ready && !status.building ? status : null;
  }, 'index should become ready');
}

async function serveRoutes(t, worker) {
  const routes = new Map(createRoutes(worker).map(({ path, handler }) => [path, handler]));
  const server = http.createServer((req, res) => {
    void routes.get(req.url.split('?')[0])(req, res);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return async (route, options) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/dsh-conversation-search/${route}`, options);
    return { status: response.status, headers: response.headers, body: await response.json() };
  };
}

test('partial route registration is rolled back when an existing route conflicts', () => {
  const active = new Set();
  const ctx = {
    webServer: {
      register(route) {
        if (route.path.endsWith('/search')) throw new Error('duplicate route');
        active.add(route.path);
        return () => active.delete(route.path);
      },
    },
  };
  assert.throws(() => registerRoutes(ctx, {}), { message: 'duplicate route' });
  assert.equal(active.size, 0);
});

test('forked search serves all routes, acknowledges rebuild and retains the old snapshot', { timeout: 10_000 }, async (t) => {
  const { home, worker, children } = createHarness(t);
  const id = 'worker-session';
  const original = '旧版🔍 SEARCH "quoted"\\path\n第二行';
  writeLog(home, id, original);
  worker.start();
  assert.equal(children.length, 1);
  assert.notEqual(children[0].pid, process.pid);
  assert.deepEqual(unpack(await worker.status()).progress, { done: 0, total: 0 });
  await waitForIndex(worker);

  const get = await serveRoutes(t, worker);
  const status = await get('status');
  assert.equal(status.body.sessions, 1);
  assert.equal(status.headers.get('cache-control'), 'no-store');
  const blank = await get('search?q=%20');
  assert.equal(blank.status, 400);
  assert.equal(blank.body.error.code, 'empty-query');
  const badKinds = await get('search?q=SEARCH&kinds=invalid');
  assert.equal(badKinds.status, 400);
  assert.equal(badKinds.body.error.code, 'bad-kinds');
  const unknown = await get('message?sessionId=missing&seq=1');
  assert.equal(unknown.status, 404);
  assert.equal(unknown.body.error.code, 'unknown-session');
  const invalidSeq = await get('message?seq=-1');
  assert.equal(invalidSeq.status, 400);
  assert.equal(invalidSeq.body.error.code, 'bad-request');
  const badMethod = await get('rebuild');
  assert.equal(badMethod.status, 405);
  const found = await get('search?q=SEARCH');
  assert.equal(found.body.results[0].sessionId, id);
  const session = await get(`session?sessionId=${id}&q=SEARCH`);
  assert.equal(session.body.hits[0].seq, 1);
  const message = await get(`message?sessionId=${id}&seq=1`);
  assert.equal(message.body.text, original);
  assert.equal((await get(`message?sessionId=${id}&seq=2`)).body.found, false);

  writeLog(home, id, 'replacement text');
  for (let index = 0; index < 64; index += 1) writeLog(home, `new-${index}`, 'other text');
  const rebuild = worker.startRebuild();
  const during = worker.status();
  const oldSearch = worker.search('SEARCH', {});
  assert.deepEqual(unpack(await rebuild), { started: true });
  assert.equal(unpack(await during).building, true);
  assert.equal(unpack(await oldSearch).totalSessions, 1);
  assert.equal((await waitForIndex(worker)).sessions, 65);
  assert.equal((await get('search?q=SEARCH')).body.totalSessions, 0);
  assert.deepEqual((await get('rebuild', { method: 'POST' })).body, { ok: true, started: true });
  await worker.stop();
  assert.equal(children[0].exitCode, 0);
  assert.equal(unpack(await worker.status()).ready, false);
});

test('Host search authorizes exact session IDs before ranking and truncation', { timeout: 10_000 }, async (t) => {
  const { home, worker } = createHarness(t);
  const allowed = 'session-shared';
  const denied = 'session-shared-private';
  writeLog(home, allowed, 'needle shared', 100);
  writeLog(home, denied, 'needle private', 200);
  worker.start();
  await waitForIndex(worker);

  const api = createConversationSearch(worker);
  const checked = new Set();
  const result = await api.search('needle', { limit: 1, allowedSessionIds: [denied] }, async (id) => {
    checked.add(id);
    return id === allowed;
  });
  assert.deepEqual(checked, new Set([allowed, denied]));
  assert.equal(result.totalSessions, 1);
  assert.equal(result.truncated, false);
  assert.deepEqual(result.results.map(({ sessionId }) => sessionId), [allowed]);
  assert.equal(result.results[0].hits[0].snippet, 'needle shared');

  const empty = await api.search('needle', { allowedSessionIds: [denied] }, () => false);
  assert.equal(empty.totalSessions, 0);
  assert.equal(empty.truncated, false);
  assert.deepEqual(empty.results, []);
  await assert.rejects(api.search('needle', { allowedSessionIds: [denied] }), { code: 'forbidden' });
  await assert.rejects(api.search('needle', {}, () => { throw new Error('authority failed'); }), /authority failed/);
  await assert.rejects(api.search(' ', {}, () => false), { code: 'empty-query' });

  const get = await serveRoutes(t, worker);
  const local = await get(`search?q=needle&limit=1&allowedSessionIds=${allowed}`);
  assert.equal(local.body.ok, true);
  assert.equal(local.body.truncated, true);
  assert.deepEqual(local.body.results.map(({ sessionId }) => sessionId), [denied]);
});

test('unexpected exit rejects pending calls, restarts the child and permits clean reactivation', { timeout: 10_000 }, async (t) => {
  const { home, worker, children } = createHarness(t);
  writeLog(home, 'worker-restart', 'worker fixture');
  worker.start();
  await waitForIndex(worker);
  const child = children[0];
  // Pause the child so that the next request is still pending when it exits.
  assert.ok(child.kill('SIGSTOP'));
  const pending = assert.rejects(worker.search('worker', {}), { code: 'internal' });
  assert.ok(child.kill('SIGKILL'));
  await pending;
  await until(() => children.length > 1, 'worker should restart');
  assert.notEqual(children[1].pid, child.pid);
  assert.equal((await waitForIndex(worker)).sessions, 1);
  assert.equal(unpack(await worker.search('worker', {})).totalSessions, 1);
  await worker.stop();
  assert.equal(children[1].exitCode, 0);
  const reloaded = createSearchWorker({ env: { ...process.env, DSH_HOME: home } });
  t.after(() => reloaded.stop());
  reloaded.start();
  assert.equal((await waitForIndex(reloaded)).sessions, 1);
  await reloaded.stop();
  assert.equal(children.length, 2);
});

test('parent IPC disconnect stops the child and clears its refresh timer', { timeout: 10_000 }, async (t) => {
  const { worker, children } = createHarness(t);
  worker.start();
  await waitForIndex(worker);
  const child = children[0];
  const closed = once(child, 'exit');
  // This closes the same IPC channel the child loses on parent exit.
  child.ref();
  child.disconnect();
  await worker.stop();
  assert.deepEqual(await closed, [0, null]);
  assert.equal(children.length, 1);
});

test('requests and automatic restarts are bounded', { timeout: 10_000 }, async (t) => {
  const home = makeHome(t);
  const children = [];
  const worker = createSearchWorker({
    env: { DSH_HOME: home },
    forkWorker(entry, args, options) {
      // Simulate a stuck dispatcher, without ever allowing it to answer.
      const child = fork(entry, [], { ...options, execArgv: ['-e', 'process.on("message", () => {});'] });
      children.push(child);
      return child;
    },
  });
  t.after(() => worker.stop());
  worker.start();
  await assert.rejects(worker.search('a'.repeat(MAX_REQUEST_BYTES), {}), { code: 'bad-request' });
  const pending = Array.from({ length: MAX_PENDING_REQUESTS }, () => assert.rejects(worker.search('query', {}), { code: 'internal' }));
  await assert.rejects(worker.search('query', {}), { message: 'too many pending search requests' });
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const child = await until(() => children[attempt], 'expected worker start attempt');
    const closed = once(child, 'exit');
    child.ref(); // The worker unrefs both handles. Keep the test alive through exit.
    child.kill('SIGKILL');
    await closed;
  }
  await Promise.all(pending);
  assert.equal(unpack(await worker.status()).error.code, 'build-failed');
  await assert.rejects(worker.search('query', {}), { message: 'search worker is unavailable' });
  assert.equal(children.length, 4);
});

test('disposing during restart backoff prevents a replacement child', { timeout: 10_000 }, async (t) => {
  const { worker, children } = createHarness(t);
  worker.start();
  await waitForIndex(worker);
  const exited = once(children[0], 'exit');
  children[0].ref();
  children[0].kill('SIGKILL');
  await exited;
  await worker.stop();
  await delay(200);
  assert.equal(children.length, 1);
});

test('the child refreshes periodically without a search request', { timeout: 10_000 }, async (t) => {
  // The worker owns the interval. Advance only that clock over the same ordered
  // IPC channel, keeping real log I/O, process startup and request deadlines.
  const clock = `
    import { mock } from 'node:test';
    mock.timers.enable({ apis: ['setInterval'] });
    process.on('message', ({ tick }) => { if (tick) mock.timers.tick(tick); });
  `;
  const { home, worker, children } = createHarness(t, ['--import', `data:text/javascript,${encodeURIComponent(clock)}`]);
  writeLog(home, 'first-session', 'first text');
  worker.start();
  assert.equal((await waitForIndex(worker)).sessions, 1);
  for (const id of ['second-session', 'third-session']) {
    writeLog(home, id, `${id} text`);
    children[0].send({ tick: 14_999 });
    await assert.rejects(worker.message(id, 1), { code: 'unknown-session' });
    children[0].send({ tick: 1 });
    // /message does not trigger a stale refresh, so success requires the timer.
    const message = await until(() => worker.message(id, 1).then(unpack, (error) => {
      if (error.code !== 'unknown-session') throw error;
      return null;
    }), 'periodic refresh should index the new session');
    assert.equal(message.text, `${id} text`);
  }
});
