/* ------------------------------------------------------------------------- *
 * dsh-conversation-search — client part 28: Chat's own navigation service.
 *
 * Chat publishes one optional `chatNavigation` Client service that lists its
 * mounted views; a view places the exact row an indexed hit names and returns
 * the confirmed row. This part only decides, before any request is sent,
 * whether one hit can be expressed exactly through that service:
 *
 *  - `legacy`: the hit cannot be expressed (no service, no single owning view,
 *    a row that exists only in the log, or a Node that names the hit but cannot
 *    be placed exactly). The caller keeps its own path and never calls the service.
 *  - `absent`: this store is published but names no Node at the hit's sequence.
 *  - `wait`: this store has published no Nodes yet. The caller waits a bounded
 *    number of ticks without revealing or scrolling, so no legacy jump
 *    precedes the request.
 *  - `new`: the exact keyed target and the Node that names it.
 *
 * A keyed request is resolved by Chat against the durable coordinate of the
 * row (`readingSeq`, or `anchorSeq` while a row has none), so the target
 * carries that coordinate and the hit's own sequence only selects the Node.
 * ------------------------------------------------------------------------- */

/** The optional Client service listing Chat's mounted views. */
function dcsChatNavigationService(ctx) {
  try {
    const service = typeof ctx?.get === 'function' ? ctx.get('chatNavigation') : undefined;
    return service && typeof service.getSnapshot === 'function' && typeof service.subscribe === 'function'
      ? service : null;
  } catch (error) {
    DCS.log.debug('chatNavigation is unavailable', error);
    return null;
  }
}

/**
 * The one mounted main view of `sessionId` that owns every given transcript root.
 * @param {object} service the `chatNavigation` service.
 * @param {string} sessionId session the jump targets.
 * @param {Array<Element|undefined>} elements transcript roots (live flow, history region) the jump works on.
 * @returns {object|null} the view, or null when the service cannot name exactly one.
 */
function dcsChatNavigationView(service, sessionId, elements) {
  let views;
  try {
    views = service.getSnapshot();
  } catch (error) {
    DCS.log.debug('chatNavigation snapshot failed', error);
    return null;
  }
  if (!views || typeof views.length !== 'number') return null;
  const candidates = [];
  for (const view of views) {
    if (!view || view.sessionId !== sessionId || view.variant !== 'main') continue;
    if (typeof view.seek !== 'function' || typeof view.pauseFollowing !== 'function') continue;
    const root = view.root;
    if (!root || typeof root.contains !== 'function') continue;
    if (!elements.every((element) => !element || root.contains(element))) continue;
    candidates.push(view);
  }
  return candidates.length === 1 ? candidates[0] : null;
}

/**
 * Whether the exact view that answered a request is still published by the service.
 * A rebinding registers a new view object, so identity tells the two apart.
 * @param {object} service the `chatNavigation` service.
 * @param {object} view the view one request was sent to.
 * @returns {boolean} whether that same view is still mounted.
 */
function dcsChatNavigationStillMounted(service, view) {
  let views;
  try {
    views = service.getSnapshot();
  } catch (error) {
    DCS.log.debug('chatNavigation snapshot failed', error);
    return false;
  }
  if (!views || typeof views.length !== 'number') return false;
  for (const candidate of views) {
    if (candidate === view) return true;
  }
  return false;
}

/** A durable event position an exact request may name. */
function dcsChatSeekSeq(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

/** The coordinate a non-pending request must equal: the settled row position, or its anchor. */
function dcsChatSeekSequence(node) {
  return node.readingSeq === undefined ? node.anchorSeq : node.readingSeq;
}

/** Whether an Assistant Node carries user-facing reply content, as Chat segments it. */
function dcsChatSeekHasReply(node) {
  if (node.kind !== 'assistant-step' || !Array.isArray(node.data?.blocks)) return false;
  return node.data.blocks.some((block) => {
    if (!block || block.kind === 'reasoning' || block.kind === 'tool-call') return false;
    return block.kind === 'text' ? String(block.text ?? '').trim() !== '' : true;
  });
}

/** Whether an Assistant Node carries reasoning the search itself reads as rendered text. */
function dcsChatSeekHasReasoning(node) {
  if (node.kind !== 'assistant-step' || !Array.isArray(node.data?.blocks)) return false;
  return node.data.blocks.some((block) => block && block.kind === 'reasoning'
    && dcsReasoningBody(String(block.text ?? '')).trim() !== '');
}

/**
 * The call id of the Tool sub-call of `node` that sits at the durable sequence `seq`.
 * @param {object} node one Chat Node.
 * @param {number} seq durable sequence of an indexed Tool hit.
 * @returns {string|null|undefined} the sub-call's call id, `null` when two different
 *   sub-calls share `seq`, and `undefined` when this row's own blocks do not name `seq`.
 */
function dcsChatSeekToolCallId(node, seq) {
  if (node.kind !== 'tool-call' || !node.data?.root) return undefined;
  let found;
  let ambiguous = false;
  for (const block of dcsToolBlocks(node.data.root)) {
    if (!block || block.seq !== seq || typeof block.callId !== 'string' || block.callId === '') continue;
    if (found !== undefined && found !== block.callId) ambiguous = true;
    found = block.callId;
  }
  return ambiguous ? null : found;
}

/**
 * Classify one indexed hit against one authorized Chat node store.
 *
 * A Tool hit is named only by one of a row's own sub-call blocks at the hit's
 * sequence; any other hit is named only by a Node's durable position, which is
 * the coordinate Chat resolves a keyed request by. Exactly one Node must name
 * it, and that Node must be placeable exactly: visible, with a durable integer
 * position, and carrying the content the hit's kind reads.
 * @param {object} hit indexed hit (`seq`, `kind`, `surface`).
 * @param {object} chat authorized node store (`order`, `nodes.get`).
 * @param {string} sessionId session the jump targets.
 * @returns {{mode: 'legacy'|'absent'|'wait'}|{mode: 'new', target: object, node: object,
 *   groupPart: 'reasoning'|'response'|undefined, callId: string|undefined}}
 */
function dcsChatSeekPlan(hit, chat, sessionId) {
  const seq = dcsChatSeekSeq(hit && hit.seq);
  if (seq === null || typeof sessionId !== 'string' || sessionId === '') return { mode: 'legacy' };
  // A row that never reached the transcript has no exact address in any store.
  if (hit && hit.surface === 'log-only') return { mode: 'legacy' };
  const kind = hit && hit.kind;
  // The Node kinds one indexed kind can be expressed through.
  const kinds = kind === 'user' ? ['user', 'steering']
    : kind === 'assistant' || kind === 'thinking' ? ['assistant-step']
    : kind === 'tool' ? ['tool-call'] : null;
  if (kinds === null) return { mode: 'legacy' };
  if (!chat || !Array.isArray(chat.order) || typeof chat.nodes?.get !== 'function') return { mode: 'wait' };

  let named = 0;
  let exact = null;
  for (const key of chat.order) {
    const node = chat.nodes.get(key);
    if (!node) continue;
    const coordinate = dcsChatSeekSequence(node);
    const callId = kind === 'tool' ? dcsChatSeekToolCallId(node, seq) : undefined;
    // A running row has no durable position yet, so nothing can name it exactly.
    if (kind === 'tool' ? callId === undefined : coordinate !== seq) continue;
    named += 1;
    if (exact !== null || callId === null || !kinds.includes(node.kind)) continue;
    if (node.visibility !== 'visible' || dcsChatSeekSeq(coordinate) === null) continue;
    const groupPart = kind === 'thinking' ? 'reasoning' : kind === 'assistant' ? 'response' : undefined;
    if (kind === 'assistant' && !dcsChatSeekHasReply(node)) continue;
    if (kind === 'thinking' && !dcsChatSeekHasReasoning(node)) continue;
    exact = { node, groupPart, callId };
  }
  if (named === 0) return { mode: 'absent' };
  if (named !== 1 || exact === null) return { mode: 'legacy' };
  const { node, groupPart, callId } = exact;
  return {
    mode: 'new',
    node,
    groupPart,
    callId,
    target: {
      sessionId,
      seq: dcsChatSeekSequence(node),
      key: node.key,
      ...(groupPart === undefined ? {} : { part: groupPart }),
    },
  };
}

/**
 * Classify one hit against the stores Chat resolves a keyed request in, in that order.
 * Chat resolves the same way: it tries the detached region first and then the
 * live window, so a store that names the hit exactly wins wherever it sits, and
 * a store that merely lacks the hit does not hide an exact one behind it.
 * @param {object} hit indexed hit.
 * @param {string} sessionId session the jump targets.
 * @param {Array<object|undefined>} stores mounted history region first, then the live window.
 * @returns the first exact plan with the store that named it, or `{ mode: 'legacy' | 'wait' }`.
 */
function dcsChatSeekPlanIn(hit, sessionId, stores) {
  let inexact = false;
  let unpublished = false;
  for (const chat of stores) {
    const plan = dcsChatSeekPlan(hit, chat, sessionId);
    if (plan.mode === 'new') return { ...plan, chat };
    if (plan.mode === 'legacy') inexact = true;
    else if (plan.mode === 'wait') unpublished = true;
  }
  // An inexact naming can never become exact by waiting; only an unpublished
  // store can still name the hit.
  return { mode: inexact || !unpublished ? 'legacy' : 'wait' };
}
