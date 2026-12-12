import fsSync from 'node:fs';
import path from 'node:path';

import { INDEX_VERSION, resolveDshHome } from '../search-core.js';

const CACHE_DIR_NAME = 'dsh-conversation-search';

/**
 * Resolve every path the service needs.
 *
 * `DSH_HOME` is honored exactly as the shipped plugins honor it (absolute,
 * `~`, `~/...` or a relative path resolved against the process cwd). Tests pass
 * a temporary `env` object and never touch the real `~/.dsh`.
 *
 * @param {Record<string, string | undefined>} [env] environment to read.
 * @param {{dshHome?: string, sessionsRoot?: string, cacheDir?: string, indexPath?: string}} [overrides]
 * @returns {{dshHome: string, sessionsRoot: string, cacheDir: string, indexPath: string}}
 */
export function resolvePaths(env = process.env, overrides = {}) {
  const dshHome = resolveDshHome(env, overrides.dshHome);
  const sessionsRoot = overrides.sessionsRoot ?? path.join(dshHome, 'sessions');
  const cacheDir = overrides.cacheDir ?? path.join(dshHome, 'cache', CACHE_DIR_NAME);
  const indexPath = overrides.indexPath ?? path.join(cacheDir, `index.v${INDEX_VERSION}.json`);
  return { dshHome, sessionsRoot, cacheDir, indexPath };
}

/** Files this plugin owns inside its cache directory, regardless of version. */
const CACHE_FILE_PATTERN = /^index\.v(\d+)\.json$/;

/** Development-only artifact written by earlier builds of this plugin. */
const DEV_ARTIFACTS = new Set(['selftest.log']);

/**
 * Remove cache files this build no longer owns: index documents from an older
 * cache version and development self-test logs. Only the plugin's own cache
 * directory is touched, and every failure is best-effort — a leftover file must
 * never block indexing.
 *
 * @param {string} cacheDir plugin cache directory.
 * @param {string} indexPath current cache file to keep.
 * @param {{fs?: typeof fsSync}} [options]
 * @returns {{removed: string[]}} basenames removed.
 */
export function pruneStaleCacheFiles(cacheDir, indexPath, options = {}) {
  const fs = options.fs ?? fsSync;
  const removed = [];
  const keep = path.basename(indexPath);
  let entries;
  try {
    entries = fs.readdirSync(cacheDir);
  } catch {
    return { removed };
  }
  for (const name of entries) {
    if (name === keep) continue;
    const staleVersion = Number(CACHE_FILE_PATTERN.exec(name)?.[1]) < INDEX_VERSION;
    if (!staleVersion && !DEV_ARTIFACTS.has(name)) continue;
    try {
      fs.unlinkSync(path.join(cacheDir, name));
      removed.push(name);
    } catch {
      // A running Host may hold the file open on some platforms; skip it.
    }
  }
  return { removed };
}
