import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// node --test runs each file in its own process. Keep the coordinator's cwd
// unchanged so it can discover the suite and resolve the preload path.
if (process.env.NODE_TEST_CONTEXT) isolate();

export function isolate() {
  const cwd = process.cwd();
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'conversation-search-'));
  const { PATH, SystemRoot } = process.env;
  for (const key of Object.keys(process.env)) {
    if (key !== 'NODE_TEST_CONTEXT') delete process.env[key];
  }
  Object.assign(process.env, {
    PATH, ...(SystemRoot ? { SystemRoot } : {}),
    HOME: root, USERPROFILE: root, TMPDIR: root, TMP: root, TEMP: root,
    DSH_HOME: path.join(root, '.dsh'), DSH_AGENTS_HOME: path.join(root, '.agents'),
    XDG_CACHE_HOME: path.join(root, '.cache'), GIT_CONFIG_NOSYSTEM: '1', NO_PROXY: '*',
  });
  process.chdir(root);
  process.once('exit', () => {
    process.chdir(cwd);
    fs.rmSync(root, { recursive: true, force: true });
  });
}
