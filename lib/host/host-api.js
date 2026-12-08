import { workerError } from './worker-protocol.js';

/** Cordis methods for trusted Host callers. Exact session lookups require caller authorization. */
export function createConversationSearch(worker) {
  return {
    async search(query, options, isAccessible) {
      if (typeof isAccessible !== 'function') {
        throw workerError('forbidden', 'search requires a Host access check');
      }
      // Snapshot the supported options once. Scope only comes from the access check.
      const { caseSensitive, wholeWord, limit, kinds, includeSubagents } = options ?? {};
      const searchOptions = {
        caseSensitive, wholeWord, limit, includeSubagents,
        kinds: Array.isArray(kinds) ? [...kinds] : kinds,
      };
      const candidates = await worker.searchCandidates(query, searchOptions);
      const allowedSessionIds = [];
      for (const sessionId of JSON.parse(candidates.json)) {
        if (await isAccessible(sessionId) === true) allowedSessionIds.push(sessionId);
      }
      const result = await worker.searchAllowed(query, searchOptions, allowedSessionIds);
      return JSON.parse(result.json);
    },
    async sessionHits(sessionId, query, options) {
      const result = await worker.sessionHits(sessionId, query, options);
      return JSON.parse(result.json);
    },
    async message(sessionId, seq) {
      const result = await worker.message(sessionId, seq);
      return JSON.parse(result.json);
    },
  };
}
