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
  if (!window) return {};
  const previous = dcsEventCursors.get(source);
  if (previous?.window === window) return previous;
  const change = window.change;
  const incremental = previous && window.revision === previous.window.revision + 1 && change && change.kind !== 'replace';
  const entries = incremental
    ? change.kind === 'settle-assistant' ? [change.entry] : change.entries
    : window.entries;
  let firstSeq = incremental ? previous.firstSeq : null;
  let lastSeq = incremental ? previous.lastSeq : null;
  for (const entry of entries ?? []) {
    if (entry?.type !== 'event') continue;
    const seq = entry.event.seq;
    firstSeq = Math.min(firstSeq ?? seq, seq);
    lastSeq = Math.max(lastSeq ?? seq, seq);
  }
  const replacement = change?.kind === 'replace' ? window.revision : previous?.replacement;
  const cursors = { window, firstSeq, lastSeq, replacement };
  dcsEventCursors.set(source, cursors);
  return cursors;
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
  const cursors = availability === 'unavailable' ? {} : dcsReadEventCursor(eventSource, eventWindow);
  return {
    ...state,
    eventSource,
    conversationSource,
    eventRevision: eventWindow?.revision,
    eventReplacement: cursors.replacement,
    eventFirstSeq: cursors.firstSeq ?? null,
    eventLastSeq: cursors.lastSeq ?? null,
    eventHasMore: eventWindow?.hasMore,
    firstSeq: conversation?.history?.firstSeq ?? null,
    reconciliation: conversation?.history?.reconciliation,
    assembled: conversation?.history !== undefined,
    inheritedFolded: conversation?.inheritedHistoryFolded === true,
    chat,
    groups,
    groupEntries: groups?.entries,
    hasMore: snapshot?.hasMore,
    busy: snapshot?.loadingOlder === true || snapshot?.historyLoadStatus === 'loading'
      || snapshot?.historyLoadStatus === 'pendingConsumption',
    supported: typeof session?.getSnapshot === 'function',
  };
}

// Chat's keyed readers are live even inside a Conversation snapshot. Copy their
// current immutable values before handing the page to an asynchronous scanner.
function dcsCapturePage(window) {
  const { chat, groups, groupEntries } = window;
  const order = chat?.order;
  const nodes = chat?.nodes?.values?.()?.slice();
  const groupSnapshots = groupEntries?.filter((entry) => entry.kind === 'group')
    .map((entry) => groups?.groupSource?.(entry.key)?.getSnapshot());
  return {
    binding: window.binding,
    epoch: window.epoch,
    availability: window.availability,
    firstSeq: window.firstSeq,
    eventFirstSeq: window.eventFirstSeq,
    eventLastSeq: window.eventLastSeq,
    eventRevision: window.eventRevision,
    eventReplacement: window.eventReplacement,
    reconciliation: window.reconciliation,
    groupEntries,
    chat: chat ? { order, nodes, groupSnapshots } : undefined,
  };
}

function dcsSameValues(left, right) {
  if (left === right) return true;
  return Boolean(left && right && left.length === right.length && left.every((value, index) => value === right[index]));
}

function dcsSameBaseline(left, right) {
  return left.reconciliation === right.reconciliation && left.eventReplacement === right.eventReplacement;
}

function dcsPageImpact(before, after, range) {
  if (!before.chat?.nodes || !after.chat?.nodes) return null;
  const turnOf = (node) => node.location?.turn?.turn;
  const inRange = (node) => [node.anchorSeq, node.readingSeq]
    .some((seq) => Number.isFinite(seq) && seq >= range.firstSeq && (range.beforeSeq === null || seq < range.beforeSeq));
  const turns = new Set(after.chat.nodes.filter(inRange).map(turnOf).filter(Number.isFinite));
  // The previously partial first Turn can be regrouped by the prepend.
  const firstOld = before.chat.nodes.filter((node) => Number.isFinite(turnOf(node)))
    .reduce((first, node) => !first || turnOf(node) < turnOf(first) ? node : first, undefined);
  if (firstOld) turns.add(turnOf(firstOld));
  const old = new Map(before.chat.nodes.map((node) => [node.key, node]));
  const next = new Map(after.chat.nodes.map((node) => [node.key, node]));
  const relevant = (node) => inRange(node) || turns.has(turnOf(node));
  const keys = new Set();
  for (const nodes of [old, next]) {
    for (const node of nodes.values()) if (relevant(node)) keys.add(node.key);
  }
  const groupsFor = (snapshot) => snapshot.chat.groupSnapshots?.filter((group) =>
    group?.members?.some((member) => keys.has(member.key))) ?? [];
  const oldGroups = groupsFor(before);
  const newGroups = groupsFor(after);
  const changed = [...keys].filter((key) => old.get(key) !== next.get(key));
  const groupKeys = new Set([...oldGroups, ...newGroups].map((group) => group.key));
  const groupOrder = (snapshot) => (snapshot.groupEntries ?? []).filter((entry) =>
    entry.kind === 'node' ? keys.has(entry.key) : groupKeys.has(entry.key));
  return {
    stable: dcsSameValues(before.chat.order, after.chat.order)
      && dcsSameValues(before.chat.nodes, after.chat.nodes)
      && dcsSameValues(before.groupEntries, after.groupEntries)
      && dcsSameValues(before.chat.groupSnapshots, after.chat.groupSnapshots),
    keys,
    changed,
    old,
    next,
    oldGroups,
    newGroups,
    order: (after.chat.order ?? []).filter((key) => keys.has(key)),
    entries: groupOrder(after),
    regrouped: !dcsSameValues(oldGroups, newGroups),
  };
}

function dcsSamePage(before, after, latest, range, impact) {
  if (after.eventFirstSeq !== latest.eventFirstSeq || after.firstSeq !== latest.firstSeq || !dcsSameBaseline(after, latest)) return false;
  if (!impact) return dcsSameValues(after.chat?.order, latest.chat?.order)
    && dcsSameValues(after.chat?.nodes, latest.chat?.nodes)
    && dcsSameValues(after.groupEntries, latest.groupEntries)
    && dcsSameValues(after.chat?.groupSnapshots, latest.chat?.groupSnapshots);
  const next = dcsPageImpact(before, latest, range);
  const sameEntries = next?.entries.length === impact.entries.length && impact.entries.every((entry, index) => {
    const other = next.entries[index];
    return entry.kind === other.kind && entry.key === other.key && entry.groupPart === other.groupPart;
  });
  return Boolean(sameEntries && (!impact.stable || next.stable) && next.keys.size === impact.keys.size
    && [...impact.keys].every((key) => next.keys.has(key) && next.next.get(key) === impact.next.get(key))
    && dcsSameValues(impact.order, next.order) && dcsSameValues(impact.newGroups, next.newGroups));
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
  // The event feed can retain the inherited prefix while Chat withholds it.
  // Only the assembled suffix can prove that an indexed hit is visible.
  if (window.inheritedFolded && (window.firstSeq === null || targetSeq < window.firstSeq)) return 'inherited-folded';
  const firstSeq = window.assembled ? window.firstSeq : window.eventFirstSeq;
  if (firstSeq !== null && firstSeq <= targetSeq && window.eventLastSeq !== null && targetSeq <= window.eventLastSeq) {
    return 'covered';
  }
  if (readiness === 'cached') return 'cached';
  if (window.eventLastSeq !== null && targetSeq > window.eventLastSeq) return 'ahead';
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
    const progress = dcsReadHistoryWindow(ctx, sessionId);
    if (progress.binding && progress.availability !== 'unavailable' && !start) start = progress;
    const invalidated = (window) => DCS.sessions.currentSessionId(ctx) !== sessionId
      || (start && !dcsSameHistory(start, window));
    if (signal.aborted) return { status: 'cancelled' };
    if (invalidated(progress)) return { status: 'invalidated' };
    onProgress?.(progress);
    // Publishing feedback can synchronously move the main view or let the host start pagination.
    const window = dcsReadHistoryWindow(ctx, sessionId);
    if (signal.aborted) return { status: 'cancelled' };
    if (invalidated(window)) return { status: 'invalidated' };
    if (start && window.availability === 'unavailable') return { status: 'unavailable' };
    const coverage = dcsJumpCoverage(window, targetSeq);
    const remaining = deadline - performance.now();
    if (coverage === 'older') {
      if (previous && window.snapshot.historyLoadStatus === 'error') return { status: 'error' };
      if (previous && !dcsOlderCursor(previous, window)) return { status: 'no-progress' };
      if (remaining <= 0) return { status: 'timeout' };
      previous = window;
      try {
        const result = await dcsAwaitHistoryTask(window.session.loadThrough(targetSeq), signal, remaining, 'timeout');
        if (signal.aborted) return { status: 'cancelled' };
        const latest = dcsReadSessionHistory(ctx, sessionId);
        if (invalidated(latest)) return { status: 'invalidated' };
        if (latest.availability === 'unavailable') return { status: 'unavailable' };
        if (result?.status === 'timeout' || result?.status === 'error') return result;
      } catch (error) {
        return { status: 'error', error };
      }
    } else if (coverage === 'busy' || coverage === 'not-ready') {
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
function dcsAwaitHistoryTask(task, signal, timeoutMs, timeoutStatus = 'unconfirmed') {
  return new Promise((resolve) => {
    const finish = (result) => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      resolve(result);
    };
    const abort = () => finish({ status: 'cancelled' });
    const timer = timeoutMs === undefined ? undefined : setTimeout(() => finish({ status: timeoutStatus }), timeoutMs);
    Promise.resolve(task).then(finish, (error) => finish({ status: 'error', error }));
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
  });
}

/**
 * One explicit earlier-search operation. The caller supplies the DOM evidence and
 * bounded scan through checkPage({ before, after, range, signal, deadline }).
 * The durable range is [range.firstSeq, range.beforeSeq); affected Chat rows
 * can extend beyond that range when a partial Turn is rebuilt. Chat order,
 * Nodes and groups are fixed values at each boundary. Return 'empty' only
 * when the main Chat evidence shows no affected searchable rows, 'checked'
 * after checking all affected rows, 'match' with a match, or 'unconfirmed'.
 * A reconciliation invalidates the command's starting range. An unconfirmed
 * extension is checked before the next request.
 */
function dcsCreateHistoryPager(ctx, { maxPages = 3, budgetMs = 2000, now = () => performance.now() } = {}) {
  let active = null;
  const inFlight = new WeakMap();
  let checkpoint = null;

  function cancel({ reset = false } = {}) {
    const run = active;
    active = null;
    run?.controller.abort();
    if (reset) checkpoint = null;
  }

  function searchEarlier({ sessionId, scope, beyondWindow, checkPage, baseline }) {
    if (beyondWindow !== true) return Promise.resolve({ status: 'within-window', pages: 0 });
    if (active?.sessionId === sessionId && Object.is(active.scope, scope)) return active.promise;
    cancel();
    const window = dcsReadHistoryWindow(ctx, sessionId);
    const run = { sessionId, scope, baseline, initial: dcsCapturePage(window), conversationSource: window.conversationSource, controller: new AbortController() };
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
      if (window.inheritedFolded) return 'inherited-folded';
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
    const unsubscriptions = [ctx.sessions.list, initial.binding?.session]
      .map((source) => source?.subscribe?.(stopOnInvalidation));
    unsubscriptions.push(run.conversationSource?.subscribe?.(() => {
      if (run.conversationSource.getSnapshot().inheritedHistoryFolded !== true) return;
      if (active === run) checkpoint = null;
      controller.abort();
    }));
    try {
      return await searchPages();
    } finally {
      for (const unsubscribe of unsubscriptions) unsubscribe?.();
    }

    async function searchPages() {
      if (!checkpoint || checkpoint.sessionId !== sessionId || !Object.is(checkpoint.scope, scope)
        || !dcsSameHistory(checkpoint.window, initial)) {
        if (run.baseline && !dcsSameHistory(run.baseline, initial)) return finish('invalidated');
        checkpoint = { sessionId, scope, window: run.baseline ?? initial };
      }
      let before = checkpoint.window;
      let pendingCheck = false;

      for (;;) {
        const window = read();
        const stopped = ended(window);
        if (stopped) return finish(stopped);
        const readiness = dcsHistoryReadiness(window);
        if (readiness !== 'ready' && readiness !== 'cached') return finish(readiness);
        if (!dcsSameBaseline(before, window)) {
          checkpoint = null;
          return finish('continue', { reason: 'reconciled' });
        }
        const remaining = deadline - now();
        if (dcsOlderCursor(before, window)) {
          if (!pendingCheck) {
            pendingCheck = true;
            pages += 1;
          }
          if (remaining <= 0) return finish('continue', { reason: 'unconfirmed' });
          if (!window.assembled || window.firstSeq === null || window.firstSeq !== window.eventFirstSeq) {
            await dcsWaitForHistoryChange(ctx, window, signal, remaining);
            continue;
          }
          if (typeof checkPage !== 'function') return finish('unsupported');
          const after = dcsCapturePage(window);
          const range = { firstSeq: after.eventFirstSeq, beforeSeq: before.eventFirstSeq };
          const impact = dcsPageImpact(before, after, range);
          // Independently cancel the page observer when its deadline expires.
          const inspection = new AbortController();
          const abortInspection = () => inspection.abort();
          signal.addEventListener('abort', abortInspection, { once: true });
          let result;
          try {
            result = await dcsAwaitHistoryTask(
              Promise.resolve().then(() => checkPage({ before, after, range, impact, signal: inspection.signal, deadline })),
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
          if (!dcsSameBaseline(window, latest)) {
            checkpoint = null;
            return finish('continue', { reason: 'reconciled' });
          }
          if (!dcsSamePage(before, after, dcsCapturePage(latest), range, impact)) return finish('continue', { reason: 'unconfirmed' });
          if (result?.status === 'match') {
            checkpoint.window = after;
            result.onChecked?.();
            return finish('match', { match: result.match });
          }
          if (result?.status === 'error') return finish('error', { error: result.error });
          if (result?.status !== 'empty' && result?.status !== 'checked') {
            return finish('continue', { reason: result?.reason ?? 'unconfirmed' });
          }
          checkpoint.window = before = after;
          result.onChecked?.();
          pendingCheck = false;
          continue;
        }
        if (readiness === 'cached') return finish('cached');
        if (!window.assembled || !window.eventSource || typeof window.session.loadOlder !== 'function'
          || typeof checkPage !== 'function' || !dcsCanPullHistory(window)) return finish('unsupported');
        const pending = inFlight.get(window.binding);
        const request = pending?.epoch === window.epoch ? pending : undefined;
        if (window.busy || request) {
          if (remaining <= 0) return finish('continue', { reason: 'busy' });
          if (request) {
            await dcsAwaitHistoryTask(request.completion, signal, remaining);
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
          if (inFlight.get(window.binding)?.completion === completion) inFlight.delete(window.binding);
        });
        inFlight.set(window.binding, { epoch: window.epoch, completion });
        const result = await dcsAwaitHistoryTask(completion, signal);
        const after = read();
        const interrupted = ended(after);
        if (interrupted) return finish(interrupted);
        if (!dcsSameBaseline(before, after)) {
          checkpoint = null;
          return finish('continue', { reason: 'reconciled' });
        }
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
