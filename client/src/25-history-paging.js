/* Public Session and Conversation readers shared by ordinary find and indexed jumps. */

function dcsReadSessionHistory(ctx, sessionId) {
  const binding = sessionId ? DCS.sessions.binding(ctx, sessionId) : undefined;
  const session = binding?.session;
  const snapshot = session?.getSnapshot?.();
  const availability = snapshot?.removed === true
    ? 'unavailable'
    : snapshot?.historyAvailability ?? (snapshot?.openState === 'open' ? 'confirmed' : 'unavailable');
  return { binding, session, snapshot, availability, epoch: snapshot?.historyEpoch };
}

const dcsEventCursors = new WeakMap();

/** Read the durable cursor without materializing the full event window on every append. */
function dcsReadEventCursor(source, window) {
  if (!window) return null;
  const previous = dcsEventCursors.get(source);
  if (previous?.window === window) return previous.firstSeq;
  const change = window.change;
  const incremental = previous && window.revision === previous.window.revision + 1 && change && change.kind !== 'replace';
  const entries = incremental
    ? change.kind === 'settle-assistant' ? [change.entry] : change.entries
    : window.entries;
  const seq = entries?.find((entry) => entry?.type === 'event')?.event.seq ?? null;
  const firstSeq = seq === null ? (incremental ? previous.firstSeq : null)
    : incremental && previous.firstSeq !== null ? Math.min(seq, previous.firstSeq) : seq;
  dcsEventCursors.set(source, { window, firstSeq });
  return firstSeq;
}

function dcsReadHistoryWindow(ctx, sessionId) {
  const state = dcsReadSessionHistory(ctx, sessionId);
  const { binding, session, snapshot, availability } = state;
  const eventSource = binding?.eventSource;
  const eventWindow = eventSource?.getSnapshot?.();
  let conversationSource;
  if (snapshot && availability !== 'unavailable') {
    try {
      conversationSource = ctx.uiConversation?.binding(binding).snapshot;
    } catch (error) {
      // A Conversation binding can disappear during Session view teardown.
      DCS.log.debug('Conversation history snapshot unavailable', error);
    }
  }
  const conversation = conversationSource?.getSnapshot();
  const chat = conversation?.views?.get?.('chat');
  const groups = conversation?.views?.grouped?.('chat');
  return {
    ...state,
    eventSource,
    conversationSource,
    eventRevision: eventWindow?.revision,
    eventFirstSeq: availability === 'unavailable' ? null : dcsReadEventCursor(eventSource, eventWindow),
    eventHasMore: eventWindow?.hasMore,
    firstSeq: conversation?.history?.firstSeq ?? null,
    reconciliation: conversation?.history?.reconciliation,
    assembled: conversation?.history !== undefined,
    chat,
    groups,
    groupEntries: groups?.entries,
    hasMore: snapshot?.hasMore,
    busy: snapshot?.loadingOlder === true || snapshot?.historyLoadStatus === 'loading'
      || snapshot?.historyLoadStatus === 'pendingConsumption',
    supported: typeof session?.getSnapshot === 'function',
  };
}

function dcsSameHistory(left, right) {
  return left.binding === right.binding && left.epoch === right.epoch;
}

function dcsHistoryReadiness(window) {
  if (!window.binding) return 'not-ready';
  if (!window.snapshot) return window.supported ? 'not-ready' : 'unsupported';
  if (window.availability === 'cached') return 'cached';
  if (window.availability !== 'confirmed') {
    if (window.snapshot.removed || window.snapshot.openState === 'open') return 'unavailable';
    return window.snapshot.openState === 'error' ? 'error' : 'not-ready';
  }
  return window.snapshot.openState === 'open' ? 'ready' : 'not-ready';
}

function dcsCanPullHistory(window) {
  // The public status is needed to distinguish deferred consumption from idle.
  return ['idle', 'loading', 'pendingConsumption', 'error'].includes(window.snapshot?.historyLoadStatus)
    && typeof window.hasMore === 'boolean';
}

/** A precise indexed target stays outside the window even if its visible turn exists. */
function dcsJumpCoverage(window, targetSeq) {
  const readiness = dcsHistoryReadiness(window);
  if (readiness !== 'ready' && readiness !== 'cached') return readiness;
  if (targetSeq === null) return 'covered';
  const firstSeq = window.assembled ? window.firstSeq : window.eventFirstSeq;
  if (firstSeq !== null && firstSeq <= targetSeq) return 'covered';
  if (readiness === 'cached') return 'cached';
  if (!dcsCanPullHistory(window) || (firstSeq === null && !window.assembled && !window.eventSource)) return 'unsupported';
  if (window.busy) return 'busy';
  if (window.eventFirstSeq !== null && window.eventFirstSeq <= targetSeq) return 'not-ready';
  if (!window.hasMore) return window.eventHasMore === true ? 'not-ready' : 'exhausted';
  if (firstSeq === null || (window.eventFirstSeq !== null && firstSeq !== window.eventFirstSeq)) return 'not-ready';
  return typeof window.session.loadThrough === 'function' ? 'older' : 'unsupported';
}

/** Load an explicitly selected indexed target while the same history remains authorized. */
async function dcsLoadJumpHistory(ctx, sessionId, targetSeq, { signal, onProgress, timeoutMs }) {
  const deadline = performance.now() + timeoutMs;
  let start;
  let previous;
  for (;;) {
    const window = dcsReadHistoryWindow(ctx, sessionId);
    if (signal.aborted) return { status: 'cancelled' };
    if (DCS.sessions.currentSessionId(ctx) !== sessionId || (start && !dcsSameHistory(start, window))) {
      return { status: 'invalidated' };
    }
    if (window.binding && window.availability !== 'unavailable' && !start) start = window;
    if (start && window.availability === 'unavailable') return { status: 'unavailable' };
    const coverage = dcsJumpCoverage(window, targetSeq);
    onProgress?.(window);
    if (coverage === 'older') {
      if (previous && window.snapshot.historyLoadStatus === 'error') return { status: 'error' };
      if (previous && !dcsOlderCursor(previous, window)) return { status: 'no-progress' };
      if (performance.now() >= deadline) return { status: 'busy' };
      previous = window;
      try {
        const result = await dcsAwaitHistoryTask(window.session.loadThrough(targetSeq), signal);
        if (result?.status === 'error') return result;
      } catch (error) {
        return { status: 'error', error };
      }
    } else if (coverage === 'busy' || coverage === 'not-ready') {
      const remaining = deadline - performance.now();
      if (remaining <= 0) return { status: coverage };
      await dcsWaitForHistoryChange(ctx, window, signal, remaining);
    } else {
      return { status: coverage };
    }
  }
}

function dcsOlderCursor(before, after) {
  return after.eventFirstSeq !== null && (before.eventFirstSeq === null || after.eventFirstSeq < before.eventFirstSeq);
}

function dcsWaitForHistoryChange(ctx, window, signal, timeoutMs) {
  return new Promise((resolve) => {
    const unsubscribers = [];
    let queued = false;
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      for (const unsubscribe of unsubscribers.splice(0)) unsubscribe();
      resolve();
    };
    const wake = () => {
      if (queued) return;
      queued = true;
      queueMicrotask(finish);
    };
    const timer = setTimeout(finish, timeoutMs);
    for (const source of [ctx.sessions.list, window.session, window.eventSource, window.conversationSource]) {
      if (typeof source?.subscribe === 'function') unsubscribers.push(source.subscribe(wake));
    }
    signal.addEventListener('abort', finish, { once: true });
    if (signal.aborted) finish();
  });
}

/** Resolve promptly on cancellation or a render deadline, even when the Host call cannot abort. */
function dcsAwaitHistoryTask(task, signal, timeoutMs) {
  return new Promise((resolve) => {
    const finish = (result) => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      resolve(result);
    };
    const abort = () => finish({ status: 'cancelled' });
    const timer = timeoutMs === undefined ? undefined : setTimeout(() => finish({ status: 'unconfirmed' }), timeoutMs);
    Promise.resolve(task).then(finish, (error) => finish({ status: 'error', error }));
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
  });
}

/**
 * One explicit earlier-search operation. The caller supplies the DOM evidence and
 * bounded scan through checkPage({ before, after, signal, deadline }). A check
 * returns { status: 'empty' | 'checked' | 'match' | 'unconfirmed', match? }.
 * Keep the last checked coverage across retries so an uncertain page is checked first.
 */
function dcsCreateHistoryPager(ctx, { maxPages = 3, budgetMs = 2000, now = () => performance.now() } = {}) {
  let active = null;
  let inFlight = null;
  let checkpoint = null;

  function cancel({ reset = false } = {}) {
    const run = active;
    active = null;
    run?.controller.abort();
    if (reset) checkpoint = null;
  }

  function searchEarlier({ sessionId, scope, beyondWindow, checkPage }) {
    if (beyondWindow !== true) return Promise.resolve({ status: 'within-window', pages: 0 });
    if (active?.sessionId === sessionId && Object.is(active.scope, scope)) return active.promise;
    cancel();
    const run = { sessionId, scope, initial: dcsReadHistoryWindow(ctx, sessionId), controller: new AbortController() };
    active = run;
    run.promise = Promise.resolve().then(() => search(run, checkPage)).finally(() => {
      if (active === run) active = null;
    });
    return run.promise;
  }

  async function search(run, checkPage) {
    const { sessionId, scope, initial, controller } = run;
    const { signal } = controller;
    const deadline = now() + budgetMs;
    let pages = 0;
    const finish = (status, extra) => ({ status, pages, ...extra });
    const read = () => dcsReadHistoryWindow(ctx, sessionId);
    const invalidated = (window) => {
      if (DCS.sessions.currentSessionId(ctx) !== sessionId || !dcsSameHistory(initial, window)) return 'invalidated';
      if (window.availability === 'unavailable' && initial.availability !== 'unavailable') return 'unavailable';
      return null;
    };
    const ended = (window) => invalidated(window) ?? (signal.aborted ? 'cancelled' : null);
    const stale = ended(dcsReadSessionHistory(ctx, sessionId));
    if (stale) return finish(stale);
    const stopOnInvalidation = () => {
      if (!invalidated(dcsReadSessionHistory(ctx, sessionId))) return;
      if (active === run) checkpoint = null;
      controller.abort();
    };
    const unsubscriptions = [ctx.sessions.list, initial.session]
      .map((source) => source?.subscribe?.(stopOnInvalidation));
    try {
      return await searchPages();
    } finally {
      for (const unsubscribe of unsubscriptions) unsubscribe?.();
    }

    async function searchPages() {
      if (!checkpoint || checkpoint.sessionId !== sessionId || !Object.is(checkpoint.scope, scope)
        || !dcsSameHistory(checkpoint.window, initial)) {
        checkpoint = { sessionId, scope, window: initial };
      }
      let before = checkpoint.window;
      let pendingCheck = false;

      for (;;) {
        const window = read();
        const stopped = ended(window);
        if (stopped) return finish(stopped);
        const readiness = dcsHistoryReadiness(window);
        if (readiness !== 'ready' && readiness !== 'cached') return finish(readiness);
        const remaining = deadline - now();
        if (dcsOlderCursor(before, window)) {
          if (!pendingCheck) {
            pendingCheck = true;
            pages += 1;
          }
          if (remaining <= 0) return finish('continue', { reason: 'unconfirmed' });
          if (!window.assembled || window.firstSeq === null || window.firstSeq > window.eventFirstSeq) {
            await dcsWaitForHistoryChange(ctx, window, signal, remaining);
            continue;
          }
          // Independently cancel the page observer when its deadline expires.
          const inspection = new AbortController();
          const abortInspection = () => inspection.abort();
          signal.addEventListener('abort', abortInspection, { once: true });
          let result;
          try {
            result = await dcsAwaitHistoryTask(
              Promise.resolve().then(() => checkPage({ before, after: window, signal: inspection.signal, deadline })),
              signal,
              remaining,
            );
          } finally {
            inspection.abort();
            signal.removeEventListener('abort', abortInspection);
          }
          const latest = read();
          const interrupted = ended(latest);
          if (interrupted) return finish(interrupted);
          if (latest.reconciliation !== window.reconciliation) return finish('continue', { reason: 'unconfirmed' });
          if (result?.status === 'match') {
            checkpoint.window = window;
            return finish('match', { match: result.match });
          }
          if (result?.status === 'error') return finish('error', { error: result.error });
          if (result?.status !== 'empty' && result?.status !== 'checked') return finish('continue', { reason: 'unconfirmed' });
          checkpoint.window = before = window;
          pendingCheck = false;
          continue;
        }
        // A same-generation replacement can move the starting cursor forward.
        if (before.reconciliation !== window.reconciliation) checkpoint.window = before = window;
        if (readiness === 'cached') return finish('cached');
        if (!window.assembled || !window.eventSource || typeof window.session.loadOlder !== 'function'
          || typeof checkPage !== 'function' || !dcsCanPullHistory(window)) return finish('unsupported');
        if (window.busy || inFlight) {
          if (remaining <= 0) return finish('continue', { reason: 'busy' });
          if (inFlight) {
            await dcsAwaitHistoryTask(inFlight, signal, remaining);
          } else {
            await dcsWaitForHistoryChange(ctx, window, signal, remaining);
            const settled = read();
            if (!settled.busy && settled.snapshot?.historyLoadStatus === 'error' && !dcsOlderCursor(before, settled)) {
              return finish(ended(settled) ?? 'error');
            }
          }
          continue;
        }
        if (window.hasMore === false && window.eventHasMore !== true) return finish('exhausted');
        if (remaining <= 0 || pages >= maxPages) return finish('continue', { reason: 'budget' });
        if (window.firstSeq === null || window.firstSeq !== window.eventFirstSeq || window.eventHasMore !== true) {
          return finish('not-ready');
        }
        // Cancellation releases the search immediately. Request ownership remains
        // until the public loadOlder promise settles.
        const completion = (async () => window.session.loadOlder())().finally(() => {
          if (inFlight === completion) inFlight = null;
        });
        inFlight = completion;
        const result = await dcsAwaitHistoryTask(completion, signal);
        const after = read();
        const interrupted = ended(after);
        if (interrupted) return finish(interrupted);
        if (result?.status === 'error') return finish('error', { error: result.error });
        if (after.snapshot?.historyLoadStatus === 'error') return finish('error');
        if (after.availability === 'cached') return finish('cached');
        if (!dcsOlderCursor(before, after) && !after.busy) {
          if (after.hasMore === false && after.eventHasMore !== true) return finish('exhausted');
          return finish('no-progress');
        }
      }
    }
  }

  return { searchEarlier, cancel };
}
