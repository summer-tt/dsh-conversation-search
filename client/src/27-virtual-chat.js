/* The Chat view owns ordering and visibility. Never traverse raw Session events
 * for text or ask React to mount a page to find out whether it matches. */
function dcsVirtualFlow(flow) {
  return flow?.dataset.chatVirtual === 'true';
}

// A detached history window has its own assembler. Only the current live
// commit authorizes it, and the getter may revoke it without replacing the DOM.
function dcsChatRegion(flow) {
  if (!dcsVirtualFlow(flow)) return null;
  const { chatHistorySession: sessionId, chatHistoryBinding: bindingId, chatHistoryEpoch: epoch } = flow.dataset;
  for (const root of document.querySelectorAll('[data-chat-history-region]')) {
    if (!dcsVirtualFlow(root) || !root.isConnected || root.closest('[hidden]')
      || root.closest('[data-conversation-session]') !== flow.closest('[data-conversation-session]')
      || root.dataset.chatHistorySession !== sessionId || root.dataset.chatHistoryBinding !== bindingId
      || root.dataset.chatHistoryEpoch !== epoch) continue;
    // A fold may have already committed in the store while the old region is still mounted.
    if (dcsReadHistoryWindow(DCS.ctx, sessionId).inheritedFolded) return null;
    const snapshot = root.getChatHistoryRegion?.();
    if (snapshot?.sessionId === sessionId && snapshot.bindingId === bindingId && snapshot.historyEpoch === Number(epoch)
      && snapshot.chat?.order && snapshot.chat.nodes?.get) return { root, chat: snapshot.chat };
  }
  return null;
}

function dcsReasoningBody(text) {
  // Mirror Chat's display rule, including an incomplete streaming signature.
  if ('<signature>'.startsWith(text)) return '';
  if (!text.startsWith('<signature>')) return text;
  const end = text.indexOf('</signature>');
  return end < 0 ? '' : text.slice(end + '</signature>'.length);
}

function* dcsToolBlocks(root) {
  if (!root) return;
  yield root;
  for (const child of root.subCalls ?? []) yield* dcsToolBlocks(child);
}

function* dcsChatParts(node, markdown) {
  const data = node.data;
  const textBlocks = (content) => (content ?? []).filter((block) => block.type === 'text').map((block) => block.text);
  if (node.kind === 'assistant-step') {
    const reply = [];
    let reasoningIndex = 0;
    for (const [blockIndex, block] of (data.blocks ?? []).entries()) {
      if (block.kind === 'text') reply.push(markdown(block.text));
      if (block.kind !== 'reasoning') continue;
      const text = dcsReasoningBody(block.text);
      if (!text.trim()) continue;
      yield { groupPart: 'reasoning', blockIndex, reasoningIndex: reasoningIndex++, blocks: [markdown(text)] };
    }
    if (reply.length) yield { groupPart: 'response', blocks: reply };
  } else if (node.kind === 'tool-call') {
    for (const tool of dcsToolBlocks(data.root)) {
      yield { callId: tool.callId, callSeq: tool.seq, blocks: [tool.name, tool.argsRaw ?? tool.call?.argsRaw, ...textBlocks(tool.content)] };
    }
  } else if (node.kind === 'question-reply') {
    // Match QuestionReplyBubble. Its raw payload also contains hidden IDs and options.
    const questions = data.questions ?? [];
    const blocks = questions.length ? [] : [data.text];
    for (const question of questions) {
      if (question.header && question.header !== question.question) blocks.push(question.header);
      const answer = data.answers?.find(item => item.id === question.id);
      const values = [...(answer?.selected ?? [])];
      const custom = answer?.custom?.trim();
      if (custom) values.push(custom);
      blocks.push(question.question, values.join(', '));
    }
    yield { blocks };
  } else if (['user', 'steering', 'context', 'turn-trigger'].includes(node.kind)) {
    yield { blocks: textBlocks(data.content) };
  }
}

function dcsChatAnchor(key, groupPart) {
  return groupPart === 'reasoning' ? JSON.stringify([key, groupPart]) : key;
}

function dcsChatSeat(rows, node, groupPart) {
  const seq = node.readingSeq === undefined ? node.anchorSeq : node.readingSeq;
  const expected = Number.isSafeInteger(seq) ? String(seq) : undefined;
  const exact = rows.get(dcsChatAnchor(node.key, groupPart));
  // An unsplit assistant has one seat with a nested reasoning disclosure.
  const row = exact ?? (groupPart === 'reasoning' ? rows.get(node.key) : null);
  if (!row || row.dataset.chatNodeKey !== node.key || row.dataset.chatReadingSeq !== expected
    || row.dataset.chatFlowKind !== node.kind || !DCS.dom.isRendered(row)) return null;
  if (row.dataset.chatGroupPart !== undefined && row.dataset.chatGroupPart !== groupPart) return null;
  if (!exact && !row.querySelector('[data-variant="think"], [data-turn-process-inline]')) return null;
  return row;
}

function dcsChatJumpNode(chat, hit, targetSeq) {
  if (!chat?.nodes?.get || targetSeq === null) return null;
  const kinds = {
    user: ['user', 'steering', 'context', 'turn-trigger', 'question-reply'],
    assistant: ['assistant-step'], thinking: ['assistant-step'], tool: ['tool-call', 'question-reply'],
  };
  let anchor = null;
  for (const key of chat.order) {
    const node = chat.nodes.get(key);
    if (!node || node.visibility !== 'visible' || !kinds[hit.kind]?.includes(node.kind)) continue;
    if (node.readingSeq === hit.seq || node.anchorSeq === hit.seq) return node;
    if (node.kind === 'tool-call') {
      for (const tool of dcsToolBlocks(node.data.root)) if (tool.seq === hit.seq) return node;
    }
    if (node.readingSeq === targetSeq || node.anchorSeq === targetSeq) anchor = node;
  }
  return anchor;
}

// Resolve the exact ReasoningRow or ToolCall inside a seat. A renderer with
// no nested disclosures may expose a flat text body directly on the seat.
function dcsChatDetail(row, target) {
  if (target.groupPart === 'reasoning') {
    const index = target.reasoningIndex ?? 0;
    if (index === 0) return row.querySelector('[data-variant="think"]') ?? row;
    return row.querySelectorAll('[data-variant="think"]')[index] ?? null;
  }
  if (target.callId !== undefined) {
    const calls = row.querySelectorAll('[data-chat-call-id]');
    if (calls.length) return Array.from(calls).find((call) => call.dataset.chatCallId === target.callId) ?? null;
  }
  return row;
}

// The viewport opens outer groups. A member can still own a separate disclosure.
function dcsOpenChatDetail(row, target, clicked) {
  if (target.groupPart !== 'reasoning' && row.dataset.chatFlowKind !== 'tool-call') return false;
  const scope = dcsChatDetail(row, target);
  const inline = scope?.closest('[data-turn-process-inline][hidden]') ?? row.querySelector('[data-turn-process-inline][hidden]');
  if (inline && !clicked.has(inline)) {
    clicked.add(inline);
    inline.dispatchEvent(new CustomEvent('dsh-chat-reveal-reading-anchor', { bubbles: true }));
    return true;
  }
  const toggle = scope?.querySelector('[data-disclosure-row][aria-expanded="false"], [data-disclosure-row] > button[aria-expanded="false"], [data-sample="bash"][aria-expanded="false"]');
  if (!toggle || clicked.has(toggle) || !DCS.dom.isRendered(toggle) || toggle.disabled) return false;
  if (target.callId !== undefined && scope !== row && toggle.closest('[data-chat-call-id]') !== scope) return false;
  clicked.add(toggle);
  toggle.click();
  return true;
}
