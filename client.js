/* dsh-conversation-search — generated browser bundle. Do not edit directly;
 * edit client/src/*.js and run `node build-client.mjs`. */
window.__ModuleLoader__.load({
  id: "@itstartstosnow/dsh-conversation-search",
  factory(require) {
    'use strict';
    const React = require('react');
    /* ===== client/src/10-shared.js ===== */
/* ------------------------------------------------------------------------- *
 * dsh-conversation-search — shared client runtime (part 10).
 *
 * Concatenated by build-client.mjs into the single browser bundle together
 * with the other client/src parts. Every part runs inside one factory scope,
 * so top-level declarations here are visible to the parts that follow.
 * ------------------------------------------------------------------------- */

/** Locale namespace owned by this plugin. */
const DCS_NS = 'conversation-search';

/** Default number of sessions a global search returns before asking to narrow. */
const DCS_RESULT_LIMIT = 20;

/** Characters of context kept on each side of a hit snippet (requirements §3). */
const DCS_SNIPPET_RADIUS = 60;

/** Mark class names carried on our own elements only. */
const DCS_CLASS = {
  root: 'dcs-root',
  panel: 'dcs-panel',
  findbar: 'dcs-findbar',
  toast: 'dcs-toast',
};

/* ------------------------------- dictionaries ------------------------------ */

const DCS_ZH = {
  'panel.title': '搜索会话',
  'panel.placeholder': '搜索所有会话内容…',
  'panel.empty': '输入关键词，搜索全部会话正文',
  'panel.emptyHint': '支持中文、英文、数字与 emoji；匹配不分大小写。',
  'panel.loading': '正在搜索…',
  'panel.indexing': '正在建立索引…',
  'panel.indexingProgress': '正在建立索引：{done}/{total} 个会话',
  'panel.error': '搜索失败：{message}',
  'panel.retry': '重试',
  'panel.more': '收起',
  'panel.expand': '展开 {count} 处命中',
  'panel.collapse': '收起命中',
  'panel.limit': '已达 {limit} 条会话上限，请缩小关键词',
  'panel.sessions': '{count} 个会话',
  'panel.hits': '{count} 处命中',
  'panel.hit.user': '用户提问',
  'panel.hit.assistant': '助手回复',
  'panel.hit.tool': '工具输出',
  'panel.hitAria': '第 {index} 处命中：{kind}',
  'panel.rebuilding': '正在重建索引…',
  'panel.rebuilt': '索引已重建',
  'panel.rebuild': '重建索引',
  'panel.noResults': '没有匹配的会话内容',
  'panel.noResultsHint': '换个关键词试试；中文两个字也能搜到。',
  'panel.moreResults': '还有更多命中未显示',
  'panel.searching': '搜索中…',

  'find.label': '在会话内查找',
  'find.placeholder': '在会话内查找…',
  'find.count': '{current}/{total}',
  'find.zero': '0/0',
  'find.prev': '上一个命中（Shift+Enter）',
  'find.next': '下一个命中（Enter）',
  'find.close': '关闭（Esc）',
  'find.emptyQuery': '输入关键词',
  'find.noResults': '无结果',
  'find.caseSensitive': '区分大小写',
  'find.wholeWord': '全词匹配',
  'find.loading': '正在回溯加载…',
  'find.loadingProgress': '正在回溯加载历史：已加载到第 {seq} 条',
  'find.cancel': '取消',
  'find.cancelled': '已取消定位',
  'find.notFound': '该条已不在当前会话历史中',
  'find.failed': '定位失败：{message}',
  'find.landed': '已定位到命中消息',
  'find.searchScope': '匹配范围为已加载的消息',
  'find.untitled': '未命名会话',

  'jump.opening': '正在打开会话…',
  'jump.loading': '正在回溯加载到命中消息…',
  'jump.loaded': '已加载到目标位置',
  'jump.missingSession': '找不到该会话',
  'jump.failed': '打开会话失败：{message}',

  'common.cancel': '取消',
  'common.close': '关闭',
};

const DCS_EN = {
  'panel.title': 'Search sessions',
  'panel.placeholder': 'Search the text of every session…',
  'panel.empty': 'Type a keyword to search every session transcript',
  'panel.emptyHint': 'Chinese, English, digits and emoji all match; case-insensitive by default.',
  'panel.loading': 'Searching…',
  'panel.indexing': 'Building the index…',
  'panel.indexingProgress': 'Building the index: {done}/{total} sessions',
  'panel.error': 'Search failed: {message}',
  'panel.retry': 'Retry',
  'panel.more': 'Show less',
  'panel.expand': 'Show {count} hits',
  'panel.collapse': 'Hide hits',
  'panel.limit': 'Stopped at {limit} sessions — narrow the keyword',
  'panel.sessions': '{count} sessions',
  'panel.hits': '{count} hits',
  'panel.hit.user': 'User prompt',
  'panel.hit.assistant': 'Assistant reply',
  'panel.hit.tool': 'Tool output',
  'panel.hitAria': 'Hit {index}: {kind}',
  'panel.rebuilding': 'Rebuilding the index…',
  'panel.rebuilt': 'Index rebuilt',
  'panel.rebuild': 'Rebuild index',
  'panel.noResults': 'No session content matched',
  'panel.noResultsHint': 'Try another keyword; two-character Chinese words match too.',
  'panel.moreResults': 'More hits are hidden',
  'panel.searching': 'Searching…',

  'find.label': 'Find in conversation',
  'find.placeholder': 'Find in conversation…',
  'find.count': '{current}/{total}',
  'find.zero': '0/0',
  'find.prev': 'Previous match (Shift+Enter)',
  'find.next': 'Next match (Enter)',
  'find.close': 'Close (Esc)',
  'find.emptyQuery': 'Type a keyword',
  'find.noResults': 'No results',
  'find.caseSensitive': 'Match case',
  'find.wholeWord': 'Whole word',
  'find.loading': 'Loading earlier history…',
  'find.loadingProgress': 'Loading earlier history: {seq} loaded',
  'find.cancel': 'Cancel',
  'find.cancelled': 'Jump cancelled',
  'find.notFound': 'That message is no longer in this session',
  'find.failed': 'Jump failed: {message}',
  'find.landed': 'Jumped to the matching message',
  'find.searchScope': 'Searches loaded messages',
  'find.untitled': 'Untitled session',

  'jump.opening': 'Opening the session…',
  'jump.loading': 'Loading history up to the hit…',
  'jump.loaded': 'Target history loaded',
  'jump.missingSession': 'That session was not found',
  'jump.failed': 'Could not open the session: {message}',

  'common.cancel': 'Cancel',
  'common.close': 'Close',
};

/* --------------------------------- helpers -------------------------------- */

/** Tiny external store with a stable snapshot reference. */
function dcsCreateStore(initial) {
  let snapshot = initial;
  const listeners = new Set();
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(next) {
      if (Object.is(next, snapshot)) return;
      snapshot = next;
      for (const listener of [...listeners]) {
        try {
          listener();
        } catch (error) {
          dcsLog.error('store listener failed', error);
        }
      }
    },
    update(producer) {
      const next = producer(snapshot);
      if (next !== undefined) this.set(next);
    },
  };
}

/** Subscribe a React component to one store. */
function dcsUseStore(store, selector) {
  const read = React.useCallback(() => (selector ? selector(store.getSnapshot()) : store.getSnapshot()), [store, selector]);
  return React.useSyncExternalStore(store.subscribe, read, read);
}

/** Interpolate `{name}` placeholders. */
function dcsFormat(template, params) {
  if (!params) return template;
  return String(template).replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

/** Minimal namespaced logger so failures are visible without flooding the console. */
const dcsLog = {
  debug(...args) {
    if (globalThis.__DCS_DEBUG__ === true) console.debug('[conversation-search]', ...args);
  },
  info(...args) {
    console.info('[conversation-search]', ...args);
  },
  warn(...args) {
    console.warn('[conversation-search]', ...args);
  },
  error(...args) {
    console.error('[conversation-search]', ...args);
  },
};

/**
 * Normalize text the same way the Host index does: unify line endings, fold
 * runs of horizontal whitespace, keep line breaks meaningful, trim ends.
 * The Host keeps a copy of this exact function; keep them in sync.
 */
function dcsNormalizeText(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\f\v\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Collapse every whitespace run (line breaks included) to one space, for matching. */
function dcsCollapseText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

/** Build a snippet around a hit inside normalized text. */
function dcsSnippet(text, start, length, radius) {
  const r = radius ?? DCS_SNIPPET_RADIUS;
  const from = Math.max(0, start - r);
  const to = Math.min(text.length, start + length + r);
  const prefix = from > 0 ? '…' : '';
  const suffix = to < text.length ? '…' : '';
  return {
    text: prefix + text.slice(from, to) + suffix,
    matchStart: prefix.length + (start - from),
    matchLength: length,
  };
}

/** Case folding used by the browser-side matching paths. */
function dcsFoldCase(text) {
  return text.toLocaleLowerCase();
}

/** Whether the character at `index` is a word character for whole-word matching. */
function dcsIsWordChar(char) {
  return char !== undefined && /[\p{L}\p{N}_]/u.test(char);
}

/**
 * Find every match of `needle` in `haystack` following the conversation find
 * rules: case folding is applied by the caller when requested, whole-word
 * requires non-word characters (or string ends) on both sides.
 * @returns array of `{ start, length }` in `haystack` coordinates.
 */
function dcsFindMatches(haystack, needle, options) {
  const { caseSensitive = false, wholeWord = false } = options ?? {};
  if (!needle) return [];
  const hay = caseSensitive ? haystack : dcsFoldCase(haystack);
  const pin = caseSensitive ? needle : dcsFoldCase(needle);
  const matches = [];
  let from = 0;
  for (;;) {
    const at = hay.indexOf(pin, from);
    if (at < 0) break;
    const end = at + pin.length;
    if (!wholeWord || (!dcsIsWordChar(hay[at - 1]) && !dcsIsWordChar(hay[end]))) {
      matches.push({ start: at, length: pin.length });
    }
    from = at + Math.max(1, pin.length);
  }
  return matches;
}

/* ---------------------------------- API ----------------------------------- */

/** Document-relative API base: the GUI is served with `<base href="./">`. */
const DCS_API_BASE = 'api/dsh-conversation-search';

/**
 * One Host API failure with a stable code so the UI can distinguish
 * "indexing", "not found" and transport errors instead of collapsing them
 * into an empty result list (requirements §3: failures must not look empty).
 */
class DcsApiError extends Error {
  constructor(code, message, status) {
    super(message || code);
    this.name = 'DcsApiError';
    this.code = code;
    this.status = status;
  }
}

/** Encode a flat query object; booleans become 1/0, nullish entries are dropped. */
function dcsQueryString(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value));
  }
  const text = search.toString();
  return text === '' ? '' : '?' + text;
}

/**
 * Call one plugin API route and unwrap its envelope.
 * @returns the `data` object of `{ ok: true, ... }` responses.
 */
async function dcsApiRequest(path, options) {
  const { method = 'GET', params, signal } = options ?? {};
  let response;
  try {
    response = await fetch(DCS_API_BASE + path + dcsQueryString(params), {
      method,
      signal,
      headers: { accept: 'application/json' },
      credentials: 'same-origin',
    });
  } catch (error) {
    if (error && error.name === 'AbortError') throw error;
    throw new DcsApiError('transport', error && error.message ? error.message : 'network request failed', 0);
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch (error) {
    throw new DcsApiError('bad-response', 'the search service returned invalid JSON', response.status);
  }
  if (!response.ok || !payload || payload.ok !== true) {
    const failure = payload && payload.error ? payload.error : {};
    throw new DcsApiError(failure.code || 'http-' + response.status, failure.message || 'search request failed', response.status);
  }
  return payload;
}

/**
 * Serialize an entry-kind selection into the wire form (`user,assistant`).
 * `undefined` means "the Host default" and is dropped from the query string.
 */
function dcsKindsParam(kinds) {
  if (kinds === undefined || kinds === null) return undefined;
  const list = Array.isArray(kinds) ? kinds : [kinds];
  const unique = [];
  for (const kind of list) {
    if (typeof kind !== 'string' || kind === '') continue;
    if (!unique.includes(kind)) unique.push(kind);
  }
  return unique.length > 0 ? unique.join(',') : '';
}

const ZEN_SEARCH_URL = '_dsh/zen-remote/client/conversation-search';

async function dcsZenSearch(hostId, operation, input, signal) {
  const response = await fetch(ZEN_SEARCH_URL, {
    credentials: 'same-origin',
    signal,
    ...(operation ? {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ hostId, operation, ...input }),
    } : {}),
  });
  if (!operation && response.status === 404) return [];
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.ok !== true) {
    throw new DcsApiError(body?.error?.code ?? 'remote-search', '', response.status);
  }
  return operation ? body.value : body.hosts;
}

const dcsApi = {
  hosts: (signal) => dcsZenSearch(null, null, null, signal),
  remote: dcsZenSearch,
  /** Index readiness, progress and counts. */
  status: (signal) => dcsApiRequest('/status', { signal }),
  /** Search every indexed session; returns sessions aggregated with their hits. */
  search: (query, options, signal) =>
    dcsApiRequest('/search', {
      signal,
      params: {
        q: query,
        caseSensitive: options?.caseSensitive ?? false,
        wholeWord: options?.wholeWord ?? false,
        limit: options?.limit ?? DCS_RESULT_LIMIT,
        kinds: dcsKindsParam(options?.kinds),
      },
    }),
  /** All hits of one session, used to prefill the find bar after a jump. */
  sessionHits: (sessionId, query, options, signal) =>
    dcsApiRequest('/session', {
      signal,
      params: {
        sessionId,
        q: query,
        caseSensitive: options?.caseSensitive ?? false,
        wholeWord: options?.wholeWord ?? false,
        kinds: dcsKindsParam(options?.kinds),
      },
    }),
  /** Fetch one indexed message to verify a jump target still exists. */
  message: (sessionId, seq, signal) => dcsApiRequest('/message', { signal, params: { sessionId, seq } }),
  /** Ask the Host to rebuild the whole index from the session logs. */
  rebuild: (signal) => dcsApiRequest('/rebuild', { method: 'POST', signal }),
};

/* ------------------------------- DOM helpers ------------------------------ */

const dcsDom = {
  /** Embedded chats can render the same Session as the main view. */
  flowCandidates() {
    return Array.from(document.querySelectorAll('[data-slot="conversation.chat.flow"], [data-chat-flow]'))
      .filter(element => !element.closest('[data-conversation-variant="embedded"]'));
  },

  mainScroll() {
    return document.querySelector('[data-conversation-variant="main"] [data-conversation-scroll]')
      ?? dcsDom.flowRoot()?.closest('[data-conversation-scroll]');
  },

  /**
   * The transcript root of the session view that is actually on screen.
   *
   * The GUI keeps other retained session views mounted but hidden (zero-sized
   * or `display: none`), and the first `[data-chat-flow]` in document order is
   * not necessarily the visible one — after `openSession` the previously shown
   * session can still come first. Picking by painted area keeps row lookups,
   * needle matching and the jump engine on the transcript the user sees.
   */
  flowRoot() {
    const candidates = dcsDom.flowCandidates();
    if (candidates.length === 0) return null;
    let best = null;
    let bestArea = 0;
    for (const element of candidates) {
      if (!element.isConnected) continue;
      const rect = element.getBoundingClientRect();
      const area = Math.max(0, rect.width) * Math.max(0, rect.height);
      if (area > bestArea) {
        best = element;
        bestArea = area;
      }
    }
    if (best !== null) return best;
    return candidates.find((element) => element.getClientRects().length > 0) || candidates[0] || null;
  },

  /** The scrollable conversation viewport that carries the transcript. */
  scrollRoot() {
    const marked = dcsDom.mainScroll();
    if (marked) return marked;
    const flow = dcsDom.flowRoot();
    if (!flow) return null;
    let node = flow;
    while (node && node !== document.body) {
      const style = getComputedStyle(node);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') return node;
      node = node.parentElement;
    }
    return null;
  },

  /** Every transcript row in DOM order. */
  rows() {
    const flow = dcsDom.flowRoot();
    if (!flow) return [];
    return Array.from(flow.querySelectorAll('[data-chat-anchor-key][data-chat-turn]'));
  },

  /** Rows belonging to one turn number. */
  rowsForTurn(turn) {
    return dcsDom.rows().filter((row) => Number(row.dataset.chatTurn) === Number(turn));
  },

  /** Whether a row is actually rendered (not inside a hidden fold or virtual gap). */
  isRendered(element) {
    if (!element || !element.isConnected) return false;
    if (element.closest('[hidden]')) return false;
    return element.getClientRects().length > 0;
  },

  /** Text nodes under `root` that belong to rendered content. */
  textNodes(root) {
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || node.nodeValue.trim() === '') return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        if (parent.closest('[hidden]')) return NodeFilter.FILTER_REJECT;
        if (parent.closest('.' + DCS_CLASS.root)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let current = walker.nextNode();
    while (current) {
      nodes.push(current);
      current = walker.nextNode();
    }
    return nodes;
  },

  /** The nearest transcript row that contains `node`. */
  rowOf(node) {
    const element = node && node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    return element ? element.closest('[data-chat-anchor-key][data-chat-turn]') : null;
  },

  /**
   * Normalize text for DOM-to-index comparison: rendered markdown drops most
   * structural characters, so both sides strip whitespace and markdown noise.
   * Kept separate from `normalizeText`, which defines indexed plain text.
   */
  normalizeForMatch(value) {
    return String(value ?? '').replace(/[\s`*_~#>|[\]()!，。：；、"'\u005c{}-]+/gu, '');
  },

  /** Official message-track anchors, in DOM order. */
  anchors(flow = dcsDom.flowRoot()) {
    if (!flow) return [];
    return Array.from(flow.querySelectorAll('[data-chat-anchor-key]'));
  },

  /**
   * Deepest rendered anchor whose text contains the normalized needle. The
   * official `[data-chat-anchor-key]` attribute is a stable host contract; our
   * own panel subtree never renders inside the flow, so no exclusion needed.
   */
  findAnchorByNeedle(needle, flow = dcsDom.flowRoot()) {
    const target = dcsDom.normalizeForMatch(needle);
    if (target === '') return null;
    let best = null;
    let bestDepth = -1;
    for (const element of dcsDom.anchors(flow)) {
      if (!dcsDom.isRendered(element)) continue;
      const text = element.textContent;
      if (!text || !dcsDom.normalizeForMatch(text).includes(target)) continue;
      let depth = 0;
      for (let node = element.parentElement; node !== null; node = node.parentElement) depth += 1;
      if (depth > bestDepth) {
        best = element;
        bestDepth = depth;
      }
    }
    return best;
  },

  /** The element that scrolls a transcript row (official conversation scrollport). */
  rowScrollPort(row) {
    if (!row) return null;
    const marked = row.closest('[data-conversation-scroll]') ?? row.closest('[data-chat-history-region]');
    if (marked) return marked;
    let node = row.parentElement;
    while (node && node !== document.body) {
      const style = getComputedStyle(node);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') return node;
      node = node.parentElement;
    }
    return document.scrollingElement || null;
  },

  /**
   * Land one row in its scrollport by writing scrollTop, never by
   * scrollIntoView: the latter walks ancestor scrollers and can move sticky
   * host chrome, which the host then fights by snapping back to the tail.
   * `align: 'top'` leaves the official reading-line offset; `'center'`
   * centers the row.
   */
  landRow(row, options) {
    if (!row || !row.isConnected) return false;
    const align = options && options.align === 'center' ? 'center' : 'top';
    const behavior = options && options.behavior ? options.behavior : 'auto';
    const port = dcsDom.rowScrollPort(row);
    if (!port) return false;
    const rowRect = row.getBoundingClientRect();
    const portRect = port === document.scrollingElement ? { top: 0, height: window.innerHeight } : port.getBoundingClientRect();
    const current = port === document.scrollingElement ? window.scrollY : port.scrollTop;
    const desired =
      align === 'center'
        ? current + (rowRect.top - portRect.top) - Math.max(0, (portRect.height - rowRect.height) / 2)
        : current + (rowRect.top - portRect.top) - 24;
    try {
      if (port === document.scrollingElement) window.scrollTo({ top: Math.max(0, desired), behavior });
      else port.scrollTo({ top: Math.max(0, desired), behavior });
      return true;
    } catch (error) {
      dcsLog.debug('landRow failed', error);
      return false;
    }
  },

  /** Whether a row currently sits inside its scrollport (with a small slack). */
  rowInPort(row) {
    if (!row || !row.isConnected) return false;
    if (!row.offsetHeight && !row.offsetWidth) return false;
    const port = dcsDom.rowScrollPort(row);
    const rowRect = row.getBoundingClientRect();
    if (!port) return rowRect.height > 0;
    if (port === document.scrollingElement) return rowRect.top >= -40 && rowRect.bottom <= window.innerHeight + 40;
    const portRect = port.getBoundingClientRect();
    const relative = rowRect.top - portRect.top;
    return relative >= -40 && relative <= port.clientHeight + 40;
  },

  /** Scroll one row into the center of the conversation viewport. */
  scrollRowIntoView(row) {
    return dcsDom.landRow(row, { align: 'center', behavior: 'smooth' });
  },

  /**
   * Bring one matched text Range into view.
   *
   * Scrolling by the enclosing row is not enough: transcript rows can be taller
   * than the viewport (a whole assistant step or a collapsed process group is
   * one row), so centering the row can leave the matched line off screen. This
   * measures the Range itself and follows the browser's find behaviour:
   *
   * - `align: 'auto'` (default): a match above the viewport lands on the first
   *   visible line, a match below lands on the last visible line, and a match
   *   already fully visible does not move the transcript at all.
   * - `align: 'top'` / `'bottom'`: force that edge (used by jump landing).
   *
   * The scroll is written through `scrollTop` and corrected once after layout
   * settles (the host re-anchors content when it prepends history or finishes a
   * fold animation); any wheel/key/pointer intent from the reader aborts the
   * correction so the plugin never fights manual scrolling.
   *
   * @param {Range|null} range matched text range; may be detached or hidden.
   * @param {Element|null} row enclosing row, used as a fallback target.
   * @param {{align?: 'auto'|'top'|'bottom', margin?: number, bottomMargin?: number,
   *   behavior?: 'auto'|'smooth', recorrect?: boolean}} [options]
   * @returns {boolean} whether a scroll was issued.
   */
  revealRange(range, row, options) {
    const opts = options || {};
    const align = opts.align === 'top' || opts.align === 'bottom' ? opts.align : 'auto';
    const margin = typeof opts.margin === 'number' ? opts.margin : 16;
    const bottomMargin = typeof opts.bottomMargin === 'number' ? opts.bottomMargin : 16;
    // The composer floats over the lower part of the transcript and grows while
    // the reader types, so "last visible line" is not the viewport bottom: park
    // downward matches on the upper two-thirds line instead, which stays clear
    // no matter how tall the composer gets.
    const bottomRatio = typeof opts.bottomRatio === 'number' && opts.bottomRatio > 0 && opts.bottomRatio < 1 ? opts.bottomRatio : 2 / 3;
    const behavior = opts.behavior === 'smooth' ? 'smooth' : 'auto';
    const recorrect = opts.recorrect !== false;

    const measure = () => {
      let rect = null;
      if (range && typeof range.getBoundingClientRect === 'function') {
        try {
          rect = range.getBoundingClientRect();
        } catch (error) {
          dcsLog.debug('range measuring failed', error);
        }
      }
      if ((rect === null || (rect.width === 0 && rect.height === 0)) && row && row.isConnected) {
        rect = row.getBoundingClientRect();
      }
      if (rect === null || (rect.width === 0 && rect.height === 0)) return null;
      const port = row ? dcsDom.rowScrollPort(row) : dcsDom.scrollRoot();
      if (!port) return null;
      const portRect =
        port === document.scrollingElement
          ? { top: 0, bottom: window.innerHeight, height: window.innerHeight }
          : port.getBoundingClientRect();
      return { rect, port, portRect };
    };

    let current = measure();
    if (!current) return false;
    // An expanded process group or tool body may clip the match inside the
    // transcript. Resolve each inner scrollport, then remeasure for its parent.
    let innerMoved = false;
    for (let element = range?.startContainer?.parentElement ?? row?.parentElement;
      element && element !== current.port && element !== document.body; element = element.parentElement) {
      if (!(element.clientHeight > 0 && element.scrollHeight > element.clientHeight)) continue;
      if (!['scroll', 'auto'].includes(getComputedStyle(element).overflowY)) continue;
      const top = element.getBoundingClientRect().top + (element.clientTop || 0);
      const inset = Math.min(24, element.clientHeight / 6);
      const above = current.rect.top - top - inset;
      const below = current.rect.bottom - top - element.clientHeight + inset;
      if (above >= 0 && below <= 0) continue;
      element.scrollTop += above < 0 || current.rect.height > element.clientHeight - inset * 2 ? above : below;
      innerMoved = true;
      current = measure();
      if (!current) return true;
    }
    const { rect, port, portRect } = current;

    /**
     * The find bar floats over the conversation's top-right corner, so "the
     * first visible line" starts below it when the bar overlaps the scroll
     * port horizontally. Without this a match aligned to the very top would be
     * hidden behind the bar itself.
     */
    const topInsetFor = (viewPort) => {
      let inset = margin;
      if (typeof opts.topInset === 'number') {
        return Math.max(inset, opts.topInset);
      }
      try {
        const bar = document.querySelector('.dcs-findbar');
        if (!bar) return inset;
        const barRect = bar.getBoundingClientRect();
        if (barRect.width === 0 || barRect.height === 0) return inset;
        const overlapsX = barRect.left < viewPort.right && barRect.right > viewPort.left;
        if (overlapsX && barRect.bottom > viewPort.top) {
          inset = Math.max(inset, barRect.bottom - viewPort.top + 8);
        }
      } catch (error) {
        dcsLog.debug('find bar measuring failed', error);
      }
      return inset;
    };

    const bottomAnchorFor = (viewPort) => viewPort.top + viewPort.height * bottomRatio;

    let mode = align;
    if (mode === 'auto') {
      const above = rect.top < portRect.top + topInsetFor(portRect);
      const below = rect.bottom > bottomAnchorFor(portRect);
      if (!above && !below) return innerMoved; // already visible in the transcript
      mode = above ? 'top' : 'bottom';
    }

    const scroller = port === document.scrollingElement ? null : port;
    const readTop = () => (scroller ? scroller.scrollTop : window.scrollY);
    const writeTop = (top) => {
      const target = Math.max(0, Math.round(top));
      try {
        if (scroller) scroller.scrollTo({ top: target, behavior });
        else window.scrollTo({ top: target, behavior });
        return true;
      } catch (error) {
        dcsLog.debug('revealRange scroll failed', error);
        return false;
      }
    };

    const desiredTop = () => {
      const latest = measure();
      if (!latest) return null;
      const top =
        mode === 'top'
          ? latest.rect.top - latest.portRect.top - topInsetFor(latest.portRect)
          : latest.rect.bottom - (bottomAnchorFor(latest.portRect) - bottomMargin);
      return readTop() + top;
    };

    const first = desiredTop();
    if (first === null) return false;
    const moved = writeTop(first);

    if (recorrect) {
      let cancelled = false;
      const stop = () => {
        cancelled = true;
        removeIntentListeners();
      };
      const onIntent = () => stop();
      const intentEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
      const addIntentListeners = () => {
        for (const type of intentEvents) window.addEventListener(type, onIntent, { capture: true, passive: true, once: true });
      };
      const removeIntentListeners = () => {
        for (const type of intentEvents) window.removeEventListener(type, onIntent, true);
      };
      addIntentListeners();
      const correct = () => {
        if (cancelled) return;
        const latest = measure();
        if (!latest) {
          stop();
          return;
        }
        const off =
          mode === 'top'
            ? latest.rect.top - (latest.portRect.top + topInsetFor(latest.portRect))
            : latest.rect.bottom - (bottomAnchorFor(latest.portRect) - bottomMargin);
        if (Math.abs(off) <= 2) {
          stop();
          return;
        }
        writeTop(readTop() + off);
      };
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => requestAnimationFrame(correct));
      }
      const timer = setTimeout(() => {
        correct();
        stop();
      }, 180);
      if (timer && typeof timer.unref === 'function') timer.unref();
    }
    return moved;
  },

  /**
   * Mark one row as the landed jump target for a moment. A class switch (not
   * inline styles) survives React reusing the row node; the stylesheet lives
   * in our own style tag, so unloading the plugin removes the look.
   */
  flashRow(row, durationMs) {
    if (!row || !row.isConnected) return () => {};
    const className = 'dcs-flash-row';
    row.classList.add(className);
    row.dataset.dcsFlash = '';
    let timer = setTimeout(() => {
      timer = null;
      dcsDom.clearRowFlash(row);
    }, durationMs ?? 6000);
    return () => {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      dcsDom.clearRowFlash(row);
    };
  },

  /** Remove the jump-target look from one row. */
  clearRowFlash(row) {
    if (!row) return;
    try {
      row.classList.remove('dcs-flash-row');
      delete row.dataset.dcsFlash;
    } catch (error) {
      dcsLog.debug('clearRowFlash failed', error);
    }
  },

  /**
   * The rectangle the floating find bar should be positioned against.
   *
   * The real transcript scrollport is `[data-conversation-scroll]` (an official
   * conversation-owned marker whose box matches the conversation area exactly).
   * The `conversation.view` slot wrapper and the chat flow element can both be
   * zero-sized (`display: contents` wrappers), so they are only fallbacks.
   */
  conversationBox() {
    const candidates = [
      dcsDom.mainScroll(),
      document.querySelector('[data-conversation-variant="main"] [data-slot="conversation.view"]'),
      dcsDom.flowRoot(),
    ];
    for (const target of candidates) {
      if (!target) continue;
      const rect = target.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) continue;
      return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
    }
    return null;
  },

  /** Whether an event target would swallow typing (so Cmd+F should not hijack it). */
  isEditable(target) {
    if (!target || !(target instanceof Element)) return false;
    const element = target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"]');
    return element !== null;
  },

  /** Focus helper that ignores focus failures from detached nodes. */
  focus(element) {
    if (!element) return;
    try {
      element.focus({ preventScroll: true });
    } catch (error) {
      dcsLog.debug('focus failed', error);
    }
  },
};

/* ---------------------------- session utilities ---------------------------- */

const dcsSessions = {
  /** Session state snapshot store from the sessions client service. */
  store(ctx) {
    return ctx.sessions.list;
  },

  /** The session currently shown in the main conversation panel. */
  currentSessionId(ctx) {
    const snapshot = ctx.sessions.list.getSnapshot();
    for (const session of Object.values(snapshot.byId ?? {})) {
      if ((session.retainedBy?.mainView ?? 0) > 0) return session.id;
    }
    return null;
  },

  /** Resolve one session's live binding (created once the view retains it). */
  binding(ctx, sessionId) {
    try {
      return ctx.sessions.binding(sessionId);
    } catch (error) {
      dcsLog.debug('sessions.binding failed', error);
      return undefined;
    }
  },

  /** Wait until `sessionId` becomes the main view session. */
  waitForMainView(ctx, sessionId, options) {
    const timeoutMs = options?.timeoutMs ?? 15000;
    const signal = options?.signal;
    return new Promise((resolve, reject) => {
      if (dcsSessions.currentSessionId(ctx) === sessionId) {
        resolve(true);
        return;
      }
      let settled = false;
      let timer = null;
      const finish = (value, error) => {
        if (settled) return;
        settled = true;
        unsubscribe();
        clearTimeout(timer);
        if (error) reject(error);
        else resolve(value);
      };
      const check = () => {
        if (dcsSessions.currentSessionId(ctx) === sessionId) finish(true);
      };
      const unsubscribe = ctx.sessions.list.subscribe(check);
      timer = setTimeout(() => finish(false, new Error('timed out waiting for the session view')), timeoutMs);
      if (signal) {
        if (signal.aborted) finish(false, new DOMException('aborted', 'AbortError'));
        else signal.addEventListener('abort', () => finish(false, new DOMException('aborted', 'AbortError')), { once: true });
      }
      check();
    });
  },

  /** Open a session in the main panel. */
  open(ctx, sessionId) {
    ctx.uiWorkspace.openSession(sessionId);
  },
};

/* ------------------------------- transitions ------------------------------ */

/** Small finite-state helper for tone + text of a transient notice. */
const dcsToast = {
  show(text, tone) {
    const handler = DCS.handlers.toast;
    if (typeof handler === 'function') handler({ text, tone: tone || 'info' });
    else dcsLog.debug('toast', tone || 'info', text);
  },
};

/* ---------------------------------- DCS ---------------------------------- */

const DCS = {
  NS: DCS_NS,
  LIMIT: DCS_RESULT_LIMIT,
  SNIPPET_RADIUS: DCS_SNIPPET_RADIUS,
  CLASS: DCS_CLASS,
  zh: DCS_ZH,
  en: DCS_EN,
  log: dcsLog,
  api: dcsApi,
  dom: dcsDom,
  sessions: dcsSessions,
  toast: dcsToast,
  createStore: dcsCreateStore,
  useStore: dcsUseStore,
  format: dcsFormat,
  normalizeText: dcsNormalizeText,
  collapseText: dcsCollapseText,
  findMatches: dcsFindMatches,
  foldCase: dcsFoldCase,
  snippet: dcsSnippet,
  normalizeForMatch: (value) => dcsDom.normalizeForMatch(value),
  ApiError: DcsApiError,
  /** Filled by apply(): the client context. */
  ctx: null,
  /** Bound translator installed by apply(). */
  t: (key) => key,
  /** Callbacks published by the find-bar part for the sidebar part. */
  handlers: {},
  /** Shared stylesheet injection state. */
  styleTag: null,
};

/**
 * Inject this plugin's stylesheet once per page. Styles live in one tag owned
 * by the plugin so a reload replaces them cleanly.
 */
DCS.injectStyles = function injectStyles() {
  if (DCS.styleTag && DCS.styleTag.isConnected) return DCS.styleTag;
  const existing = document.querySelector('style[data-dcs-styles]');
  if (existing) {
    DCS.styleTag = existing;
    return existing;
  }
  const tag = document.createElement('style');
  tag.dataset.dcsStyles = '';
  tag.textContent = DCS_STYLES;
  document.head.appendChild(tag);
  DCS.styleTag = tag;
  return tag;
};

/** Build our CSS once; the string is plain CSS with theme tokens only. */
const DCS_STYLES = `
.dcs-root { color: var(--dsw-alias-label-primary); font-size: 14px; }

.dcs-panel { display: flex; flex-direction: column; min-height: 0; height: 100%; overflow: hidden; }
.dcs-panel__scroll { flex: 1; min-height: 0; overflow: auto; scrollbar-gutter: stable; }
.dcs-panel__content { max-width: 860px; margin: 0 auto; padding: 20px clamp(16px, 4vw, 32px) 40px; }
.dcs-panel__heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.dcs-panel__heading h1 { margin: 0; font-size: 20px; font-weight: 500; line-height: 28px; }
.dcs-panel__action { border: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-elevated-fill); color: var(--dsw-alias-label-primary); border-radius: var(--dsw-radius-md, 8px); height: 30px; padding: 0 12px; font: inherit; font-size: 13px; cursor: pointer; }
.dcs-panel__action:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dcs-panel__action:disabled { opacity: 0.5; cursor: default; }
.dcs-panel__field { display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 12px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); margin-bottom: 12px; }
.dcs-panel__field:focus-within { border-color: var(--dsw-alias-state-business-primary); }
.dcs-panel__field svg { flex: none; color: var(--dsw-alias-label-tertiary); }
.dcs-panel__input { flex: 1; min-width: 0; height: 100%; border: 0; outline: none; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 14px; }
.dcs-panel__input::placeholder { color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary)); }
.dcs-panel__status { color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; margin: 0 0 10px; }
.dcs-panel__status--error { color: var(--dsw-alias-state-error-primary, #d9534f); }
.dcs-panel__list { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }
.dcs-panel__row { border-radius: 12px; }
.dcs-panel__row:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dcs-panel__summary { display: flex; align-items: flex-start; gap: 10px; width: 100%; padding: 10px 10px; border-radius: 12px; background: none; border: 0; text-align: left; color: inherit; font: inherit; cursor: pointer; }
.dcs-panel__summary:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px; }
.dcs-panel__title { display: block; font-weight: 500; line-height: 22px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dcs-panel__meta { display: block; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; margin-top: 2px; }
.dcs-panel__snippet { display: block; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; margin-top: 4px; overflow-wrap: anywhere; }
.dcs-panel__snippet mark, .dcs-panel__snippet .dcs-hit { background: var(--dcs-find-match-bg); color: inherit; border-radius: 3px; padding: 0 1px; }
.dcs-panel__chevron { flex: none; color: var(--dsw-alias-label-tertiary); margin-top: 3px; transition: transform 0.12s ease; }
.dcs-panel__row[data-open="true"] .dcs-panel__chevron { transform: rotate(90deg); }
.dcs-panel__hits { display: flex; flex-direction: column; gap: 2px; list-style: none; margin: 2px 0 8px; padding: 0 10px 6px 34px; }
.dcs-panel__hit { display: flex; gap: 8px; width: 100%; padding: 6px 8px; border: 0; border-radius: 8px; background: none; color: inherit; font: inherit; font-size: 13px; line-height: 19px; text-align: left; cursor: pointer; }
.dcs-panel__hit:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dcs-panel__hitIndex { flex: none; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }
.dcs-panel__hitKind { flex: none; color: var(--dsw-alias-state-business-primary, #7a9bf0); font-size: 12px; }
.dcs-panel__hitText { min-width: 0; overflow-wrap: anywhere; color: var(--dsw-alias-label-secondary); }
.dcs-panel__scopeWrap { position: relative; margin-bottom: 12px; }
.dcs-panel__field { margin-bottom: 0; }
.dcs-panel__scopeButton { display: inline-flex; align-items: center; gap: 4px; flex: none; height: 26px; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 12px; cursor: pointer; }
.dcs-panel__scopeButton:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); }
.dcs-panel__scopeButton[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dcs-panel__scopeCount { font-variant-numeric: tabular-nums; color: var(--dsw-alias-state-business-primary, #7a9bf0); }
.dcs-panel__scopePopover { position: absolute; z-index: 12; top: calc(100% + 6px); right: 0; width: min(288px, 100%); max-height: min(65vh, 420px); overflow-y: auto; padding: 10px 12px; border-radius: 12px; background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1)); border: 0.5px solid var(--dsw-alias-border-l3); box-shadow: var(--dsw-elevation-panel); }
.dcs-panel__scopeRow { display: flex; align-items: center; gap: 8px; padding: 4px 2px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); cursor: pointer; border-radius: 6px; }
.dcs-panel__scopeRow:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dcs-panel__scopeRow input { accent-color: var(--dsw-alias-state-business-primary, #7a9bf0); margin: 0; }
.dcs-panel__scopeRow input:disabled + span { color: var(--dsw-alias-label-tertiary); }
.dcs-panel__scopeHint { margin: 6px 2px 0; color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary)); font-size: 11px; line-height: 16px; }
.dcs-panel__scopeGroup + .dcs-panel__scopeGroup { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-l3); }
.dcs-panel__scopeHeading { margin: 0 2px 4px; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dcs-panel__scopeNested { padding-inline-start: 16px; }
.dcs-panel__scopeRow small { margin-inline-start: auto; color: var(--dsw-alias-label-tertiary); }
.dcs-panel__empty { padding: 40px 8px; text-align: center; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 21px; }
.dcs-panel__emptyTitle { font-size: 14px; color: var(--dsw-alias-label-secondary); margin: 0 0 6px; }
.dcs-panel__empty p { margin: 0; }
.dcs-panel__spinner { display: inline-block; width: 14px; height: 14px; margin-right: 6px; vertical-align: -2px; border-radius: 50%; border: 1.5px solid var(--dsw-alias-border-l3); border-top-color: var(--dsw-alias-state-business-primary, #7a9bf0); animation: dcs-spin 0.9s linear infinite; }
@keyframes dcs-spin { to { transform: rotate(360deg); } }

.dcs-findbar { position: fixed; z-index: 30; display: flex; align-items: center; gap: 6px; padding: 6px 8px; border-radius: 14px; background: color-mix(in srgb, var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1)) 72%, transparent); backdrop-filter: blur(10px) saturate(1.4); -webkit-backdrop-filter: blur(10px) saturate(1.4); box-shadow: var(--dsw-elevation-panel); border: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-primary); font-size: 13px; }
.dcs-findbar__input { width: 180px; min-width: 120px; height: 26px; border: 0; outline: none; background: transparent; color: inherit; font: inherit; font-size: 13px; }
.dcs-findbar__input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dcs-findbar__count { color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; min-width: 38px; text-align: center; font-size: 12px; }
.dcs-findbar__button { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.dcs-findbar__button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dcs-findbar__button:disabled { opacity: 0.35; cursor: default; }
.dcs-findbar__button[data-active="true"] { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dcs-findbar__button:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
.dcs-findbar__divider { width: 0.5px; height: 18px; background: var(--dsw-alias-border-l3); margin: 0 2px; }
.dcs-findbar__state { color: var(--dsw-alias-label-tertiary); font-size: 12px; white-space: nowrap; }
.dcs-findbar__progress { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; white-space: nowrap; }
.dcs-findbar__cancel { border: 0; background: none; color: var(--dsw-alias-state-business-primary, #7a9bf0); cursor: pointer; font: inherit; font-size: 12px; padding: 0 2px; }

.dcs-toast { position: fixed; z-index: 31; max-width: 360px; padding: 8px 12px; border-radius: 12px; background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1)); box-shadow: var(--dsw-elevation-panel); border: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 19px; }
.dcs-toast[data-tone="error"] { color: var(--dsw-alias-state-error-primary, #d9534f); }

:root {
  /* Highlighter palette: yellow marker on purpose — search hits must not be
     confused with clickable links (which use the theme's business blue). */
  --dcs-find-match-bg: rgba(255, 212, 32, 0.45);
  --dcs-find-current-bg: #ffd43b;
  --dcs-find-current-fg: #241d00;
  --dcs-jump-flash: #f5a623;
}
::highlight(dcs-find-match) { background-color: var(--dcs-find-match-bg); color: inherit; }
::highlight(dcs-find-current) { background-color: var(--dcs-find-current-bg); color: var(--dcs-find-current-fg); }

.dcs-flash-row { outline: 2px solid var(--dcs-jump-flash) !important; outline-offset: 6px !important; border-radius: 12px; transition: outline-color 160ms ease-in-out; }

@media (prefers-reduced-motion: reduce) {
  .dcs-panel__chevron, .dcs-panel__spinner { animation: none; transition: none; }
}
`;

    /* ===== client/src/20-search-panel.js ===== */
/* ------------------------------------------------------------------------- *
 * dsh-conversation-search — left sidebar global search panel (part 20).
 *
 * Registers the plugin's sidebar row (`sidebar.panellist`) and the page it
 * opens (`main`), then owns the whole search interaction: search-as-you-type
 * with abortable requests, session-aggregated results with expandable hits,
 * index-status / rebuild handling, and the hand-off to the find-bar part via
 * `DCS.handlers.jumpToHit`.
 *
 * Everything lives inside `DCS.startSearchPanel` so the concatenated bundle
 * has exactly one new top-level binding (the function assignment itself) and
 * cannot collide with the other client parts.
 * ------------------------------------------------------------------------- */

DCS.startSearchPanel = function startSearchPanel(ctx) {
  /** Main panel id and sidebar row id for this feature. */
  const PANEL_ID = 'conversation-search';
  /** Idle time before a typed query is sent (requirements §3: search-as-you-type). */
  const SEARCH_DEBOUNCE_MS = 250;
  /** Entry kinds a search can include, in menu order. */
  const KIND_ORDER = ['user', 'assistant', 'tool', 'thinking'];
  /** Default scope: what a reader sees as "the conversation" right away. */
  const DEFAULT_KINDS = ['user', 'assistant'];

  /** Status polling cadence while the index is being (re)built. */
  const STATUS_POLL_MS = 500;
  /** Give up polling after this many consecutive status failures (shows retry). */
  const STATUS_MAX_FAILURES = 12;
  /** Ignore an immediately "settled" status right after a rebuild request, so a
   * race between the POST response and the indexing flags cannot end the poll
   * before the Host actually started building. */
  const REBUILD_SETTLE_FLOOR_MS = 700;

  /* --------------------------- extra translations -------------------------- */

  Object.assign(DCS.zh, {
    'panel.extra.errorCode': '错误码：{code}',
    'panel.extra.statusFailed': '无法获取索引状态：{message}',
    'panel.extra.indexWarning': '索引有部分内容未能读取：{message}',
    'panel.extra.jumpUnavailable': '定位功能尚未就绪，请稍后再试',
    'panel.extra.stale': '历史已压缩',
  });
  Object.assign(DCS.en, {
    'panel.extra.errorCode': 'Error code: {code}',
    'panel.extra.statusFailed': 'Could not read the index status: {message}',
    'panel.extra.indexWarning': 'Parts of the index could not be read: {message}',
    'panel.extra.jumpUnavailable': 'Jumping is not ready yet — try again in a moment',
    'panel.extra.stale': 'Compacted away',
  });
  Object.assign(DCS.zh, {
    'panel.scope.label': '范围',
    'panel.scope.summary': '范围：{summary}',
    'panel.scope.user': '用户提问',
    'panel.scope.assistant': '助手回复',
    'panel.scope.tool': '工具输出',
    'panel.scope.thinking': '思考过程',
    'panel.scope.content': '搜索内容',
    'panel.scope.hosts': '搜索 Host',
    'panel.scope.local': '本机',
    'panel.scope.allRemotes': '全部远端 Host',
    'panel.scope.allHosts': '全部 Host',
    'panel.scope.remoteCount': '{count} 台远端',
    'panel.scope.localAndRemotes': '本机 + {count} 台远端',
    'panel.scope.noHosts': '请选择至少一台 Host',
    'panel.scope.offline': '离线',
    'panel.scope.hostsFailed': '无法获取远端 Host 列表',
    'panel.scope.searchFailed': '搜索未完成：{hosts}',
    'panel.scope.searching': '正在搜索：{hosts}',
    'panel.scope.keepOne': '至少保留一个搜索范围',
    'panel.hit.thinking': '思考过程',
  });
  Object.assign(DCS.en, {
    'panel.scope.label': 'Scope',
    'panel.scope.summary': 'Scope: {summary}',
    'panel.scope.user': 'User prompts',
    'panel.scope.assistant': 'Assistant replies',
    'panel.scope.tool': 'Tool output',
    'panel.scope.thinking': 'Thinking',
    'panel.scope.content': 'Search content',
    'panel.scope.hosts': 'Search Hosts',
    'panel.scope.local': 'This Host',
    'panel.scope.allRemotes': 'All remote Hosts',
    'panel.scope.allHosts': 'All Hosts',
    'panel.scope.remoteCount': '{count} remote',
    'panel.scope.localAndRemotes': 'Local + {count} remote',
    'panel.scope.noHosts': 'Select at least one Host',
    'panel.scope.offline': 'Offline',
    'panel.scope.hostsFailed': 'Could not load remote Hosts',
    'panel.scope.searchFailed': 'Search incomplete: {hosts}',
    'panel.scope.searching': 'Searching: {hosts}',
    'panel.scope.keepOne': 'Keep at least one search scope',
    'panel.hit.thinking': 'Thinking',
  });

  /* -------------------------------- helpers -------------------------------- */

  /** Normalize `status.error` / thrown failures into `{ code, message }`. */
  function normalizeIndexError(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === 'string') return { code: 'index', message: value };
    if (typeof value === 'object') {
      return {
        code: value.code ? String(value.code) : 'index',
        message: value.message ? String(value.message) : '',
      };
    }
    return null;
  }

  /** Normalize `status.progress` into `{ done, total }` or null. */
  function normalizeProgress(value) {
    if (!value || typeof value !== 'object') return null;
    const done = Number(value.done);
    const total = Number(value.total);
    if (!Number.isFinite(done) || !Number.isFinite(total) || total <= 0) return null;
    return { done: Math.max(0, Math.floor(done)), total: Math.max(1, Math.floor(total)) };
  }

  /** Failure object carried by the error state; `action` tells Retry what to do. */
  function failureOf(error, action) {
    const code = error && error.code ? String(error.code) : 'unknown';
    const message = error && error.message ? String(error.message) : '';
    return { code, message, action };
  }

  /* ----------------------------- state & flows ----------------------------- */

  const store = DCS.createStore({
    /** Raw text in the input, kept untrimmed for editing. */
    query: '',
    /** 'idle' | 'loading' | 'results' | 'error' */
    phase: 'idle',
    /** Last successful `/search` payload. */
    response: null,
    /** `{ code, message, action }` of the failure currently shown. */
    error: null,
    /** sessionId -> true for expanded result rows. */
    expanded: {},
    /** Entry kinds included in the query (`user`/`assistant`/`tool`/`thinking`). */
    kinds: DEFAULT_KINDS.slice(),
    localSelected: true,
    remoteSelection: [], // null selects all paired remote Hosts, including newly paired Hosts
    hosts: [],
    hostsFailed: false,
    pendingHosts: [],
    failedHosts: [],
    /** Last known index readiness, from `/status` or a successful search. */
    index: { known: false, ready: false, building: false, progress: null, error: null },
    /** True between a rebuild request and the rebuilt index becoming ready. */
    rebuilding: false,
  });

  /** The page component is mounted only while this panel is selected. */
  let mounted = false;
  /** Monotonic token invalidating stale search responses after abort/retype. */
  let requestSeq = 0;
  let searchAbort = null;
  let hostsAbort = null;
  let debounceTimer = null;
  let statusTimer = null;
  let statusAbort = null;
  let statusGeneration = 0;
  let statusFailures = 0;
  let rebuildAbort = null;

  function snapshot() {
    return store.getSnapshot();
  }

  /** Abort the in-flight search (if any) and invalidate its completion handlers. */
  function abortSearch() {
    requestSeq += 1;
    if (searchAbort) {
      const controller = searchAbort;
      searchAbort = null;
      try {
        controller.abort();
      } catch (error) {
        DCS.log.debug('abort search failed', error);
      }
    }
  }

  function clearDebounce() {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  }

  /* ------------------------------- searching ------------------------------- */

  /** Fire the debounced search for whatever the input currently holds. */
  function scheduleSearch() {
    clearDebounce();
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      if (!mounted) return;
      const query = snapshot().query.trim();
      if (query !== '') runSearch(query);
    }, SEARCH_DEBOUNCE_MS);
  }

  /** Input handler: update the text, cancel the previous request, restart the debounce. */
  function setQuery(value) {
    const query = typeof value === 'string' ? value : '';
    const trimmed = query.trim();
    abortSearch();
    if (trimmed === '') {
      clearDebounce();
      store.update((state) => ({ ...state, query, phase: 'idle', response: null, error: null, pendingHosts: [], failedHosts: [] }));
      return;
    }
    store.update((state) => ({ ...state, query, phase: 'idle', error: null, pendingHosts: [], failedHosts: [] }));
    scheduleSearch();
  }

  /** Enter: skip the debounce and search the current text immediately. */
  function searchNow() {
    clearDebounce();
    const query = snapshot().query.trim();
    if (query !== '') runSearch(query);
  }

  /** Send one search request; new input / unmount aborts it. */
  function runSearch(rawQuery) {
    const query = String(rawQuery == null ? '' : rawQuery).trim();
    clearDebounce();
    abortSearch();
    if (query === '') {
      store.update((state) => ({ ...state, phase: 'idle', response: null, error: null }));
      return;
    }
    const state = snapshot();
    const sources = selectedRemoteHosts(state);
    if (state.localSelected) sources.unshift({ id: null, name: DCS.t('panel.scope.local') });
    if (sources.length === 0) {
      store.update((current) => ({ ...current, phase: 'idle', response: null, error: null }));
      return;
    }
    const seq = ++requestSeq;
    const controller = new AbortController();
    searchAbort = controller;
    const options = { caseSensitive: false, wholeWord: false, limit: DCS.LIMIT, kinds: state.kinds };
    const pending = new Set(sources);
    const completed = new Map();
    const failed = new Map();
    store.update((current) => ({ ...current, phase: 'loading', response: null, error: null,
      expanded: {}, failedHosts: [], pendingHosts: sources.map((host) => host.name) }));

    function publish(host, payload, error) {
      if (!mounted || seq !== requestSeq) return;
      pending.delete(host);
      if (payload) completed.set(host, payload);
      else failed.set(host, error);
      if (!pending.size) searchAbort = null;
      if (!pending.size && !completed.size && sources.length === 1 && sources[0].id === null) {
        store.update((current) => ({ ...current, pendingHosts: [] }));
        handleSearchFailure(error);
        return;
      }
      const results = [];
      let truncated = false;
      let localSucceeded = false;
      for (const [source, value] of completed) {
        truncated ||= value.truncated === true;
        localSucceeded ||= source.id === null;
        for (const session of value.results) {
          results.push({ ...session, hostId: source.id, hostName: source.name });
        }
      }
      const newest = (row) => (row.hits ?? []).reduce((latest, hit) => Math.max(latest, Number(hit.time) || 0), 0) || Number(row.updatedAt) || 0;
      results.sort((a, b) => newest(b) - newest(a) || a.sessionId.localeCompare(b.sessionId));
      truncated ||= results.length > DCS.LIMIT;
      const visible = results.slice(0, DCS.LIMIT);
      store.update((current) => ({
        ...current,
        phase: completed.size && (visible.length || !pending.size) ? 'results' : pending.size ? 'loading' : 'error',
        response: completed.size ? { query: { text: query, ...options }, results: visible, totalSessions: visible.length, truncated } : null,
        error: !completed.size && !pending.size ? { action: 'search', code: 'remote-search', message: '' } : null,
        pendingHosts: [...pending].map((source) => source.name),
        failedHosts: [...failed.keys()].map((source) => source.name),
        index: localSucceeded ? { ...current.index, known: true, ready: true, building: false, progress: null } : current.index,
      }));
    }

    for (const host of sources) {
      const request = host.id === null
        ? DCS.api.search(query, options, controller.signal)
        : DCS.api.remote(host.id, 'search', { query, options }, controller.signal);
      request.then(
        (payload) => payload && Array.isArray(payload.results)
          ? publish(host, payload)
          : publish(host, null, new DcsApiError('bad-response', '', 502)),
        (error) => publish(host, null, error),
      );
    }
  }

  /** Route a failed search into either the indexing state or the error state. */
  function handleSearchFailure(error) {
    const code = error && error.code ? String(error.code) : 'unknown';
    const status = error && typeof error.status === 'number' ? error.status : 0;
    if (code === 'indexing' || status === 503) {
      store.update((state) => ({
        ...state,
        phase: 'idle',
        response: null,
        error: null,
        index: { known: true, ready: false, building: true, progress: state.index.progress, error: null },
      }));
      startStatusPolling();
      return;
    }
    store.update((state) => ({ ...state, phase: 'error', response: null, error: failureOf(error, 'search') }));
  }

  /* ---------------------------- index status poll --------------------------- */

  function stopStatusPolling() {
    statusGeneration += 1;
    if (statusTimer !== null) {
      clearTimeout(statusTimer);
      statusTimer = null;
    }
    if (statusAbort) {
      const controller = statusAbort;
      statusAbort = null;
      try {
        controller.abort();
      } catch (error) {
        DCS.log.debug('abort status request failed', error);
      }
    }
  }

  /**
   * Poll `/status` until the index settles (ready, or failed). Used for the
   * first build (search answers 503 `indexing`) and after a rebuild request.
   */
  function startStatusPolling() {
    stopStatusPolling();
    const generation = statusGeneration;
    const startedAt = Date.now();
    let sawBuilding = false;
    statusFailures = 0;

    function schedule(delay) {
      if (generation !== statusGeneration) return;
      statusTimer = setTimeout(tick, delay);
    }

    function tick() {
      statusTimer = null;
      if (generation !== statusGeneration || !mounted) return;
      const controller = new AbortController();
      statusAbort = controller;
      DCS.api.status(controller.signal).then(
        (status) => {
          if (generation !== statusGeneration || !mounted) return;
          statusAbort = null;
          statusFailures = 0;
          const index = {
            known: true,
            ready: status.ready === true,
            building: status.building === true,
            progress: normalizeProgress(status.progress),
            error: normalizeIndexError(status.error),
          };
          if (index.building) sawBuilding = true;
          store.update((state) => ({ ...state, index }));
          const settled = index.building !== true && (index.ready === true || index.error !== null);
          if (!settled) {
            schedule(STATUS_POLL_MS);
            return;
          }
          const justRebuilt = snapshot().rebuilding === true;
          if (justRebuilt && !sawBuilding && Date.now() - startedAt < REBUILD_SETTLE_FLOOR_MS) {
            schedule(STATUS_POLL_MS);
            return;
          }
          finishStatusPolling(status);
        },
        (error) => {
          if (generation !== statusGeneration || !mounted) return;
          statusAbort = null;
          if (error && error.name === 'AbortError') return;
          statusFailures += 1;
          if (statusFailures < STATUS_MAX_FAILURES) {
            schedule(STATUS_POLL_MS);
            return;
          }
          const failure = failureOf(error, 'status');
          if (!failure.message) failure.message = failure.code;
          store.update((state) => ({
            ...state,
            rebuilding: false,
            index: { ...state.index, known: true, building: false, error: failure },
            // Keep results visible; only a page with nothing to show flips to error.
            ...(state.phase === 'results' ? {} : { phase: 'error', response: null, error: failure }),
          }));
        },
      );
    }

    schedule(0);
  }

  /** The index stopped building: resume the user's query or report failure. */
  function finishStatusPolling(status) {
    const state = snapshot();
    const wasRebuilding = state.rebuilding === true;
    const indexError = normalizeIndexError(status.error);
    if (status.ready !== true && indexError !== null) {
      const failure = { ...indexError, action: 'rebuild' };
      if (!failure.message) failure.message = failure.code;
      store.update((current) => ({ ...current, rebuilding: false, phase: 'error', response: null, error: failure }));
      return;
    }
    store.update((current) => ({ ...current, rebuilding: false }));
    const latest = snapshot();
    const query = latest.query.trim();
    const phase = latest.phase;
    if (query !== '' && (wasRebuilding || phase === 'loading' || phase === 'idle' || phase === 'error')) {
      runSearch(query);
      return;
    }
    if (query === '' && phase !== 'results') {
      store.update((current) => ({ ...current, phase: 'idle', response: null, error: null }));
    }
  }

  /* ----------------------------- rebuild & retry ---------------------------- */

  /** POST /rebuild, then poll /status until the index is ready again. */
  function rebuild() {
    const state = snapshot();
    if (state.rebuilding === true) return;
    abortSearch();
    store.update((current) => ({
      ...current,
      rebuilding: true,
      error: null,
      index: { ...current.index, known: true, building: true, progress: null, error: null },
    }));
    const controller = new AbortController();
    rebuildAbort = controller;
    DCS.api.rebuild(controller.signal).then(
      () => {
        rebuildAbort = null;
        if (!mounted) return;
        startStatusPolling();
      },
      (error) => {
        rebuildAbort = null;
        if (!mounted) return;
        if (error && error.name === 'AbortError') return;
        const failure = failureOf(error, 'rebuild');
        store.update((current) => ({
          ...current,
          rebuilding: false,
          index: { ...current.index, building: false },
          phase: 'error',
          response: null,
          error: failure,
        }));
      },
    );
  }

  /** Retry button: replay whatever failed (search / status / rebuild). */
  function retry() {
    const state = snapshot();
    if (state.rebuilding === true) return;
    const action = state.error && state.error.action;
    if (action === 'rebuild') {
      rebuild();
      return;
    }
    if (action === 'status') {
      startStatusPolling();
      return;
    }
    if (state.localSelected && selectedRemoteHosts(state).length === 0 && state.index.known === true && state.index.ready !== true) {
      if (state.index.building === true) startStatusPolling();
      else rebuild();
      return;
    }
    const query = state.query.trim();
    if (query !== '') runSearch(query);
    else startStatusPolling();
  }

  /* ------------------------------ row actions ------------------------------ */

  function toggleExpanded(sessionId) {
    store.update((state) => {
      const expanded = { ...state.expanded };
      if (expanded[sessionId]) delete expanded[sessionId];
      else expanded[sessionId] = true;
      return { ...state, expanded };
    });
  }

  /** Ordered, de-duplicated selection of entry kinds. */
  function normalizeKinds(next) {
    const wanted = Array.isArray(next) ? next : [];
    return KIND_ORDER.filter((kind) => wanted.includes(kind));
  }

  /**
   * Replace the search scope and re-run the current query. At least one kind
   * must stay selected: an empty scope would silently return nothing.
   */
  function setKinds(next) {
    const kinds = normalizeKinds(next);
    if (kinds.length === 0) {
      DCS.toast.show(DCS.t('panel.scope.keepOne'), 'error');
      return;
    }
    const current = snapshot().kinds;
    if (current.length === kinds.length && current.every((kind, index) => kind === kinds[index])) return;
    store.update((state) => ({ ...state, kinds, expanded: {} }));
    const query = snapshot().query.trim();
    if (query !== '') {
      runSearch(query);
      return;
    }
    store.update((state) => ({ ...state, phase: 'idle', response: null, error: null }));
  }

  /** Tick or untick one kind in the scope menu. */
  function toggleKind(kind) {
    const current = snapshot().kinds;
    if (current.includes(kind)) {
      if (current.length <= 1) {
        DCS.toast.show(DCS.t('panel.scope.keepOne'), 'error');
        return;
      }
      setKinds(current.filter((entry) => entry !== kind));
      return;
    }
    setKinds(KIND_ORDER.filter((entry) => entry === kind || current.includes(entry)));
  }

  function selectedRemoteHosts(state) {
    if (state.remoteSelection === null) return [...state.hosts];
    return state.hosts.filter((host) => state.remoteSelection.includes(host.id));
  }

  function setHostScope(localSelected, remoteSelection) {
    clearDebounce();
    abortSearch();
    store.update((state) => ({ ...state, localSelected, remoteSelection, expanded: {},
      phase: 'idle', response: null, error: null, pendingHosts: [], failedHosts: [] }));
    const query = snapshot().query.trim();
    if (query !== '') runSearch(query);
  }

  function refreshHosts() {
    hostsAbort?.abort();
    const controller = new AbortController();
    hostsAbort = controller;
    DCS.api.hosts(controller.signal).then((hosts) => {
      if (!mounted || controller.signal.aborted) return;
      const previous = snapshot();
      const next = Array.isArray(hosts) ? hosts.filter((host) => typeof host?.id === 'string' && typeof host.name === 'string') : [];
      const remoteSelection = previous.remoteSelection?.filter((id) => next.some((host) => host.id === id)) ?? null;
      store.update((state) => ({ ...state, hosts: next, hostsFailed: false, remoteSelection }));
      const before = selectedRemoteHosts(previous).map((host) => host.id).join(',');
      const after = selectedRemoteHosts(snapshot()).map((host) => host.id).join(',');
      if (before !== after && previous.query.trim() !== '') runSearch(previous.query.trim());
    }, () => {
      if (mounted && !controller.signal.aborted) store.update((state) => ({ ...state, hostsFailed: true }));
    });
  }

  /** Hand a hit to the find-bar part; it owns opening/focusing/landing. */
  function jumpToHit(session, hit) {
    const handler = DCS.handlers && DCS.handlers.jumpToHit;
    if (typeof handler !== 'function') {
      DCS.toast.show(DCS.t('panel.extra.jumpUnavailable'), 'error');
      return;
    }
    const state = snapshot();
    const response = state.response;
    const echo = response && response.query ? response.query : {};
    const payload = {
      sessionId: session.sessionId,
      hostId: session.hostId,
      kinds: state.kinds,
      seq: hit.seq,
      // `anchorSeq` / `surface` are newer Host fields: the find bar scrolls to
      // the surface message for log-only rows and refuses shadowed hits. Keep
      // them undefined for older Hosts (the find bar then falls back to `seq`).
      anchorSeq: hit.anchorSeq,
      surface: hit.surface,
      turn: hit.turn,
      kind: hit.kind,
      title: typeof session.title === 'string' ? session.title : '',
      // Carrying the index snippet saves the find bar a `/session` round-trip
      // and gives it a text needle from text the GUI actually renders.
      snippet: typeof hit.snippet === 'string' ? hit.snippet : undefined,
      matchStart: typeof hit.matchStart === 'number' ? hit.matchStart : undefined,
      matchLength: typeof hit.matchLength === 'number' ? hit.matchLength : undefined,
      query: typeof echo.text === 'string' && echo.text !== '' ? echo.text : state.query.trim(),
      caseSensitive: echo.caseSensitive === true,
      wholeWord: echo.wholeWord === true,
    };
    try {
      const result = handler(payload);
      if (result && typeof result.then === 'function') {
        result.catch((error) => DCS.log.warn('jumpToHit failed', error));
      }
    } catch (error) {
      DCS.log.warn('jumpToHit threw', error);
    }
  }

  /* ------------------------------ mount lifecycle --------------------------- */

  /** The page mounted: resume whatever was pending before it was hidden. */
  function attach() {
    if (mounted) return;
    mounted = true;
    refreshHosts();
    const state = snapshot();
    const index = state.index;
    if (state.rebuilding === true || index.known !== true || index.ready !== true || index.building === true) {
      startStatusPolling();
      if (selectedRemoteHosts(state).length === 0) return;
    }
    if (state.query.trim() !== '' && (state.phase === 'loading' || state.phase === 'idle')) {
      runSearch(state.query.trim());
    }
  }

  /** The page unmounted: stop every timer and request, keep the results. */
  function detach() {
    if (!mounted) return;
    mounted = false;
    hostsAbort?.abort();
    hostsAbort = null;
    clearDebounce();
    abortSearch();
    stopStatusPolling();
    if (rebuildAbort) {
      const controller = rebuildAbort;
      rebuildAbort = null;
      try {
        controller.abort();
      } catch (error) {
        DCS.log.debug('abort rebuild failed', error);
      }
    }
  }

  /* --------------------------------- render -------------------------------- */

  /** Locale-aware short date/time formatter for "last updated". */
  function buildDateFormatter() {
    let locale;
    try {
      if (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) {
        locale = document.documentElement.lang;
      }
    } catch (error) {
      locale = undefined;
    }
    try {
      return new Intl.DateTimeFormat(locale || undefined, { dateStyle: 'short', timeStyle: 'short' });
    } catch (error) {
      try {
        return new Intl.DateTimeFormat(locale || undefined, {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });
      } catch (inner) {
        return null;
      }
    }
  }

  /**
   * Resolve the six exclusive page states (requirements §3). Index problems
   * outrank query states; a failure never renders as "no results".
   */
  function resolveView(state) {
    const index = state.index;
    if (state.localSelected && selectedRemoteHosts(state).length === 0 && index.known === true) {
      if (index.building === true) return { kind: 'indexing' };
      if (index.ready !== true) {
        if (index.error) return { kind: 'error', error: index.error };
        return { kind: 'indexing' };
      }
    }
    if (!state.localSelected && selectedRemoteHosts(state).length === 0) return { kind: 'noHosts' };
    if (state.query.trim() === '') return { kind: 'empty' };
    if (state.phase === 'error') return { kind: 'error', error: state.error };
    if (state.phase === 'results' && state.response) {
      const total = Number(state.response.totalSessions);
      const results = Array.isArray(state.response.results) ? state.response.results : [];
      const count = Number.isFinite(total) ? total : results.length;
      return count > 0 ? { kind: 'results', response: state.response } : { kind: 'noResults' };
    }
    return { kind: 'loading' };
  }

  /** The search page component (slot `main`, rendered while the row is active). */
  function SearchPanelPage(props) {
    const t = typeof props.t === 'function' ? props.t : DCS.t;
    const state = DCS.useStore(store);
    const inputRef = React.useRef(null);
    const scopeRef = React.useRef(null);
    const [scopeOpen, setScopeOpen] = React.useState(false);
    const dateFormatter = React.useMemo(() => buildDateFormatter(), [t]);

    React.useEffect(() => {
      attach();
      DCS.dom.focus(inputRef.current);
      return () => detach();
    }, []);

    // Dismiss the scope menu on outside click / Escape, like a native popover.
    React.useEffect(() => {
      if (!scopeOpen) return undefined;
      const onPointerDown = (event) => {
        const root = scopeRef.current;
        if (root && event.target instanceof Node && root.contains(event.target)) return;
        setScopeOpen(false);
      };
      const onKeyDown = (event) => {
        if (event.key === 'Escape') setScopeOpen(false);
      };
      document.addEventListener('pointerdown', onPointerDown, true);
      document.addEventListener('keydown', onKeyDown, true);
      return () => {
        document.removeEventListener('pointerdown', onPointerDown, true);
        document.removeEventListener('keydown', onKeyDown, true);
      };
    }, [scopeOpen]);

    const index = state.index;
    const view = resolveView(state);
    const busy =
      state.rebuilding === true || (index.known === true && (index.building === true || index.ready !== true));

    function formatTimestamp(value) {
      const ms = Number(value);
      if (!Number.isFinite(ms) || ms <= 0) return '';
      const date = new Date(ms);
      if (Number.isNaN(date.getTime())) return '';
      if (dateFormatter) {
        try {
          return dateFormatter.format(date);
        } catch (error) {
          DCS.log.debug('date format failed', error);
        }
      }
      try {
        return date.toLocaleString();
      } catch (error) {
        return '';
      }
    }

    function kindLabel(kind) {
      if (kind === 'user' || kind === 'assistant' || kind === 'tool' || kind === 'thinking') return t('panel.hit.' + kind);
      return String(kind || '');
    }

    /** Snippet text with the keyword wrapped in `<mark>` (snippet-relative coords). */
    function highlighted(text, hit) {
      const raw = typeof text === 'string' ? text : '';
      if (!hit) return [raw];
      const start = Number(hit.matchStart);
      const length = Number(hit.matchLength);
      if (!Number.isFinite(start) || !Number.isFinite(length) || length <= 0) return [raw];
      if (start < 0 || start + length > raw.length) return [raw];
      return [
        raw.slice(0, start),
        React.createElement('mark', { key: 'dcs-hit' }, raw.slice(start, start + length)),
        raw.slice(start + length),
      ];
    }

    function renderChevron(open) {
      return React.createElement(
        'svg',
        {
          className: 'dcs-panel__chevron',
          width: 14,
          height: 14,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
        },
        React.createElement('path', {
          d: open ? 'M3.5 6 8 10.5 12.5 6' : 'M6 3.5 10.5 8 6 12.5',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function renderSpinner() {
      return React.createElement('span', { className: 'dcs-panel__spinner', 'aria-hidden': 'true' });
    }

    function renderEmptyBlock(titleText, hintText) {
      return React.createElement(
        'div',
        { className: 'dcs-panel__empty' },
        React.createElement('p', { className: 'dcs-panel__emptyTitle' }, titleText),
        hintText ? React.createElement('p', null, hintText) : null,
      );
    }

    function renderIndexingBlock() {
      const progress = index.progress;
      const text = progress
        ? t('panel.indexingProgress', { done: progress.done, total: progress.total })
        : t('panel.indexing');
      const children = [
        React.createElement('p', { key: 'text', className: 'dcs-panel__emptyTitle' }, renderSpinner(), text),
      ];
      if (progress) {
        const percent = Math.max(0, Math.min(100, Math.round((progress.done / progress.total) * 100)));
        children.push(
          React.createElement(
            'div',
            {
              key: 'bar',
              style: {
                maxWidth: '280px',
                height: '4px',
                margin: '10px auto 0',
                borderRadius: '2px',
                background: 'var(--dsw-alias-border-l3)',
                overflow: 'hidden',
              },
            },
            React.createElement('div', {
              style: {
                width: percent + '%',
                minWidth: percent > 0 ? '4px' : '0',
                height: '100%',
                borderRadius: '2px',
                background: 'var(--dsw-alias-state-business-primary, #7a9bf0)',
                transition: 'width 200ms ease',
              },
            }),
          ),
        );
      }
      return React.createElement('div', { className: 'dcs-panel__empty' }, children);
    }

    function renderErrorBlock(failure) {
      const info = failure || {};
      const message = typeof info.message === 'string' && info.message !== '' ? info.message : '';
      const code = typeof info.code === 'string' && info.code !== '' ? info.code : 'unknown';
      return React.createElement(
        'div',
        { className: 'dcs-panel__empty' },
        React.createElement(
          'p',
          { className: 'dcs-panel__status dcs-panel__status--error', style: { margin: '0 0 6px' } },
          t('panel.error', { message: message || code }),
        ),
        React.createElement('p', { style: { margin: '0 0 12px' } }, t('panel.extra.errorCode', { code })),
        React.createElement(
          'p',
          { style: { margin: 0 } },
          React.createElement(
            'button',
            { type: 'button', className: 'dcs-panel__action', onClick: retry },
            t('panel.retry'),
          ),
        ),
      );
    }

    function renderSessionRow(session, sessionIndex) {
      const sessionId = String(session.sessionId || '');
      const hits = Array.isArray(session.hits) ? session.hits : [];
      const numericHitCount = Number(session.hitCount);
      const hitCount = Number.isFinite(numericHitCount) ? numericHitCount : hits.length;
      const expanded = state.expanded[sessionId] === true;
      const first = hits[0];
      const title = typeof session.title === 'string' && session.title !== '' ? session.title : t('find.untitled');
      const meta = [];
      if (session.hostName) meta.push(session.hostName);
      const timeText = formatTimestamp(session.updatedAt);
      if (timeText !== '') meta.push(timeText);
      meta.push(t('panel.hits', { count: hitCount }));
      if (first) meta.push(kindLabel(first.kind));
      // Shadowed hits stay clickable (the find bar owns the "not in history"
      // message); this tag only warns before the click.
      if (first && first.surface === 'shadowed') meta.push(t('panel.extra.stale'));

      const summary = React.createElement(
        'button',
        {
          key: 'summary',
          type: 'button',
          className: 'dcs-panel__summary',
          'aria-expanded': expanded ? 'true' : 'false',
          title: expanded ? t('panel.collapse') : t('panel.expand', { count: hitCount }),
          onClick: () => toggleExpanded(sessionId),
        },
        renderChevron(expanded),
        React.createElement(
          'span',
          { style: { flex: '1', minWidth: 0 } },
          React.createElement('span', { className: 'dcs-panel__title' }, title),
          React.createElement('span', { className: 'dcs-panel__meta' }, meta.join(' · ')),
          first
            ? React.createElement('span', { className: 'dcs-panel__snippet' }, highlighted(first.snippet, first))
            : null,
        ),
      );

      const rowChildren = [summary];
      if (expanded) {
        const hitRows = hits.map((hit, hitIndex) =>
          React.createElement(
            'li',
            { key: 'hit-' + String(hit.seq) + '-' + String(hitIndex) },
            React.createElement(
              'button',
              {
                type: 'button',
                className: 'dcs-panel__hit',
                'aria-label': t('panel.hitAria', { index: hitIndex + 1, kind: kindLabel(hit.kind) }),
                onClick: () => jumpToHit(session, hit),
              },
              React.createElement('span', { className: 'dcs-panel__hitIndex' }, String(hitIndex + 1)),
              React.createElement('span', { className: 'dcs-panel__hitKind' }, kindLabel(hit.kind)),
              hit.surface === 'shadowed'
                ? React.createElement(
                    'span',
                    {
                      className: 'dcs-panel__hitKind',
                      style: { color: 'var(--dsw-alias-label-tertiary)', fontSize: '11px' },
                      title: t('panel.extra.stale'),
                    },
                    t('panel.extra.stale'),
                  )
                : null,
              React.createElement('span', { className: 'dcs-panel__hitText' }, highlighted(hit.snippet, hit)),
            ),
          ),
        );
        if (hitCount > hits.length || session.hitsTruncated === true) {
          hitRows.push(
            React.createElement(
              'li',
              { key: 'more', className: 'dcs-panel__status', style: { margin: 0, padding: '4px 8px' } },
              t('panel.moreResults'),
            ),
          );
        }
        rowChildren.push(React.createElement('ul', { key: 'hits', className: 'dcs-panel__hits' }, hitRows));
      }

      return React.createElement(
        'li',
        {
          key: sessionId !== '' ? sessionId : 'session-' + String(sessionIndex),
          className: 'dcs-panel__row',
          'data-open': expanded ? 'true' : 'false',
        },
        rowChildren,
      );
    }

    function renderResultsBlock(response) {
      const results = Array.isArray(response.results) ? response.results : [];
      const total = Number(response.totalSessions);
      const count = Number.isFinite(total) ? total : results.length;
      const children = [
        React.createElement('p', { key: 'count', className: 'dcs-panel__status' }, t('panel.sessions', { count })),
      ];
      if (response.truncated === true) {
        children.push(
          React.createElement('p', { key: 'limit', className: 'dcs-panel__status' }, t('panel.limit', { limit: DCS.LIMIT })),
        );
      }
      children.push(React.createElement('ul', { key: 'list', className: 'dcs-panel__list' }, results.map(renderSessionRow)));
      return React.createElement('div', null, children);
    }

    function renderBody() {
      switch (view.kind) {
        case 'indexing':
          return renderIndexingBlock();
        case 'loading':
          return React.createElement(
            'div',
            { className: 'dcs-panel__empty' },
            React.createElement('p', { className: 'dcs-panel__emptyTitle' }, renderSpinner(), t('panel.loading')),
          );
        case 'error':
          return renderErrorBlock(view.error);
        case 'noHosts':
          return renderEmptyBlock(t('panel.scope.noHosts'));
        case 'noResults':
          return renderEmptyBlock(t('panel.noResults'), t('panel.noResultsHint'));
        case 'results':
          return renderResultsBlock(view.response);
        case 'empty':
        default:
          return renderEmptyBlock(t('panel.empty'), t('panel.emptyHint'));
      }
    }

    function onInputKeyDown(event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        searchNow();
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setQuery('');
        const input = event.currentTarget;
        if (input && typeof input.blur === 'function') input.blur();
      }
    }

    const heading = React.createElement(
      'div',
      { className: 'dcs-panel__heading' },
      React.createElement('h1', null, t('panel.title')),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'dcs-panel__action',
          disabled: busy,
          title: busy ? t('panel.rebuilding') : t('panel.rebuild'),
          onClick: rebuild,
        },
        busy ? t('panel.rebuilding') : t('panel.rebuild'),
      ),
    );

    const scopeSummary = state.kinds.map((kind) => t('panel.scope.' + kind)).join(' + ');
    const scopeRows = KIND_ORDER.map((kind) => {
      const checked = state.kinds.includes(kind);
      return React.createElement(
        'label',
        { key: kind, className: 'dcs-panel__scopeRow' },
        React.createElement('input', {
          type: 'checkbox',
          checked,
          disabled: checked && state.kinds.length <= 1,
          onChange: () => toggleKind(kind),
        }),
        React.createElement('span', null, t('panel.scope.' + kind)),
      );
    });

    const remotes = selectedRemoteHosts(state);
    const allRemote = state.hosts.length > 0 && remotes.length === state.hosts.length;
    const scopeHosts = allRemote
      ? t(state.localSelected ? 'panel.scope.allHosts' : 'panel.scope.allRemotes')
      : remotes.length ? t(state.localSelected ? 'panel.scope.localAndRemotes' : 'panel.scope.remoteCount', { count: remotes.length })
        : t(state.localSelected ? 'panel.scope.local' : 'panel.scope.noHosts');
    function hostCheckbox(key, text, checked, onChange, { mixed = false, status } = {}) {
      return React.createElement('label', { key, className: 'dcs-panel__scopeRow' },
        React.createElement('input', { type: 'checkbox', checked, onChange,
          ref: (input) => { if (input) input.indeterminate = mixed; } }),
        React.createElement('span', null, text),
        status ? React.createElement('small', null, status) : null,
      );
    }
    const hostRows = [hostCheckbox('local', t('panel.scope.local'), state.localSelected,
      () => setHostScope(!state.localSelected, state.remoteSelection))];
    if (state.hosts.length > 0) {
      hostRows.push(hostCheckbox('all', t('panel.scope.allRemotes'), allRemote,
        () => setHostScope(state.localSelected, allRemote ? [] : null), { mixed: !allRemote && remotes.length > 0 }));
      hostRows.push(React.createElement('div', { key: 'remotes', className: 'dcs-panel__scopeNested' }, state.hosts.map((host) => {
        const checked = remotes.some((row) => row.id === host.id);
        return hostCheckbox(host.id, host.name, checked, () => {
          const ids = remotes.map((row) => row.id);
          setHostScope(state.localSelected, checked ? ids.filter((id) => id !== host.id) : [...ids, host.id]);
        }, { status: host.online === false ? t('panel.scope.offline') : undefined });
      })));
    }
    if (state.hostsFailed) hostRows.push(React.createElement('p', { key: 'hosts-error', className: 'dcs-panel__scopeHint' }, t('panel.scope.hostsFailed')));

    const field = React.createElement(
      'div',
      { className: 'dcs-panel__scopeWrap', ref: scopeRef },
      React.createElement(
        'div',
        { className: 'dcs-panel__field' },
        React.createElement(
          'svg',
          { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
          React.createElement('circle', { cx: 7, cy: 7, r: 4.75, stroke: 'currentColor', strokeWidth: 1.5 }),
          React.createElement('path', {
            d: 'M10.4 10.4 14 14',
            stroke: 'currentColor',
            strokeWidth: 1.5,
            strokeLinecap: 'round',
          }),
        ),
        React.createElement('input', {
          ref: inputRef,
          className: 'dcs-panel__input',
          type: 'text',
          value: state.query,
          placeholder: t('panel.placeholder'),
          'aria-label': t('panel.placeholder'),
          autoComplete: 'off',
          spellCheck: false,
          onChange: (event) => setQuery(event.target.value),
          onKeyDown: onInputKeyDown,
        }),
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'dcs-panel__scopeButton',
            'aria-expanded': scopeOpen ? 'true' : 'false',
            'aria-haspopup': 'dialog',
            title: t('panel.scope.summary', { summary: scopeSummary + ' · ' + scopeHosts }),
            onClick: () => { if (!scopeOpen) refreshHosts(); setScopeOpen(!scopeOpen); },
          },
          t('panel.scope.label'),
          React.createElement('span', { className: 'dcs-panel__scopeCount' }, String(state.kinds.length)),
          React.createElement('span', null, '· ' + scopeHosts),
        ),
      ),
      scopeOpen
        ? React.createElement(
            'div',
            { className: 'dcs-panel__scopePopover', role: 'dialog', 'aria-label': t('panel.scope.label') },
            React.createElement('div', { className: 'dcs-panel__scopeGroup' },
              React.createElement('p', { className: 'dcs-panel__scopeHeading' }, t('panel.scope.content')), scopeRows),
            React.createElement('div', { className: 'dcs-panel__scopeGroup' },
              React.createElement('p', { className: 'dcs-panel__scopeHeading' }, t('panel.scope.hosts')), hostRows),
          )
        : null,
    );

    const strips = [];
    for (const [key, hosts] of [['searchFailed', state.failedHosts], ['searching', state.pendingHosts]]) {
      if (hosts.length && state.query.trim() !== '') strips.push(React.createElement('p', { key, role: 'status', className: 'dcs-panel__status' },
        t('panel.scope.' + key, { hosts: hosts.join(', ') })));
    }
    if (state.rebuilding === true && index.building !== true) {
      strips.push(
        React.createElement(
          'p',
          { key: 'rebuilding', className: 'dcs-panel__status' },
          renderSpinner(),
          t('panel.rebuilding'),
        ),
      );
    }
    if (index.error && view.kind !== 'error') {
      const failure = index.error;
      const message = failure.message || failure.code;
      const text =
        failure.code === 'status'
          ? t('panel.extra.statusFailed', { message })
          : t('panel.extra.indexWarning', { message });
      strips.push(React.createElement('p', { key: 'index-warning', className: 'dcs-panel__status' }, text));
    }

    return React.createElement(
      'section',
      {
        className: DCS.CLASS.root + ' ' + DCS.CLASS.panel,
        'data-dcs-panel': PANEL_ID,
        'aria-label': t('panel.title'),
        'aria-busy': view.kind === 'loading' || view.kind === 'indexing' ? 'true' : undefined,
      },
      React.createElement(
        'div',
        { className: 'dcs-panel__scroll' },
        React.createElement(
          'div',
          { className: 'dcs-panel__content' },
          heading,
          field,
          strips.length > 0 ? strips : null,
          renderBody(),
        ),
      ),
    );
  }

  /** The sidebar row glyph: an 16/18px magnifier drawn with `currentColor`. */
  function SearchGlyph(props) {
    const rawSize = props && props.size;
    const size = Number.isFinite(Number(rawSize)) && Number(rawSize) > 0 ? Number(rawSize) : 18;
    const active = Boolean(props && props.active === true);
    return React.createElement(
      'svg',
      {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
        style: { display: 'block' },
      },
      React.createElement('circle', {
        cx: 6.75,
        cy: 6.75,
        r: active ? 4.9 : 4.6,
        stroke: 'currentColor',
        strokeWidth: active ? 1.6 : 1.4,
      }),
      React.createElement('path', {
        d: active ? 'M10.5 10.5 14.2 14.2' : 'M10.3 10.3 14 14',
        stroke: 'currentColor',
        strokeWidth: active ? 1.6 : 1.4,
        strokeLinecap: 'round',
      }),
    );
  }

  /* ------------------------------- registers ------------------------------- */

  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 5,
        locale: DCS.NS,
        label: () => DCS.t('panel.title'),
      },
      SearchGlyph,
    ),
  );

  ctx.slots.inject('main', () =>
    ctx.slots.register(
      {
        name: 'main',
        key: PANEL_ID,
        locale: DCS.NS,
      },
      SearchPanelPage,
    ),
  );

  /** Exposed for assembly/debug tests; the app itself does not use the return value. */
  return {
    PANEL_ID,
    store,
    attach,
    detach,
    setQuery,
    searchNow,
    runSearch,
    retry,
    rebuild,
    toggleExpanded,
    setKinds,
    toggleKind,
    setHostScope,
    jumpToHit,
    getSnapshot: snapshot,
  };
};

    /* ===== client/src/25-history-paging.js ===== */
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

    /* ===== client/src/27-virtual-chat.js ===== */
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

    /* ===== client/src/28-chat-navigation.js ===== */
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

    /* ===== client/src/30-find-bar.js ===== */
/* ------------------------------------------------------------------------- *
 * dsh-conversation-search — client part 30: in-conversation find bar + jump.
 *
 * Owns three pieces of the browser half:
 *  1. a floating find bar pinned to the conversation's top-right corner
 *     (registered into `shell.overlay`, so it floats above the transcript
 *     without taking layout space);
 *  2. a match engine over the *currently loaded* transcript rows, painted
 *     through the CSS Custom Highlight API (`::highlight(dcs-find-match)` /
 *     `::highlight(dcs-find-current)`), with `n/m` always equal to the number
 *     of painted ranges;
 *  3. the cross-part jump engine published as `DCS.handlers.jumpToHit`: open
 *     the session, page older history until the target message is loaded,
 *     then patrol-land the row (scrollTop math only — never scrollIntoView)
 *     until it sticks, flash it, and make it the find bar's current match.
 *
 * Coordinates with the shared runtime (10-shared.js, read-only): no imports,
 * no own DOM outside the slot's React subtree, no writes to document.body,
 * theme-token colours only. Every listener, observer, timer and highlight
 * created here is released from this part's `ctx.effect` cleanup or a matching
 * React effect.
 *
 * Known constraints / assumptions (also reported to the Lead):
 *  - Match navigation reveals the matched text Range (`DCS.dom.revealRange`,
 *    align 'auto') instead of centering the enclosing row: rows can be taller
 *    than the viewport, and an already visible match must not move the reader.
 *  - Search scope is the *loaded* transcript, as the contract states. Text in
 *    collapsed folds (`hidden="until-found"`) is not scanned; row matching also
 *    uses only painted text so a collapsed child cannot fake a hit.
 *  - Jump targeting uses two needle tiers: a *context needle* (the hit snippet's
 *    ~16 chars on each side of the match) first, then the loose snippet/query
 *    needles. The context needle decides row preference, visibility and the
 *    current occurrence, so a common word that also appears in visible body
 *    text cannot masquerade as a collapsed thinking/tool hit. For those kinds an
 *    invisible context needle always triggers expansion: the target turn's
 *    `[aria-expanded="false"]` switches are clicked (div or button; max 8,
 *    ~120ms settle, 4s budget), then the context Range is revealed with
 *    align 'top' and made the current match. When the text still cannot be
 *    shown the jump falls back to loose snippet fragments (6–60 char pieces
 *    split on whitespace/punctuation, target turn first then the whole flow,
 *    ≤1.5s): tool output usually survives only as a compact preview row, so
 *    the row carrying `git status --short`/the tool name is landed and flashed
 *    with `find.toolFallback` ("open 查看 for the full output"); folded
 *    reasoning/other hits keep `find.expandedFallback`. No fallback ever
 *    claims the message disappeared or leaves the bar stuck in jumping.
 *  - The highlight budget is independent of ordered match navigation.
 *  - Landing never calls scrollIntoView (it would drag sticky host chrome and
 *    the host then snaps back): it is scrollTop math via DCS.dom.landRow, in a
 *    350ms patrol / 900ms stick loop, because the host re-renders and
 *    re-scrolls after opening and paging.
 *  - Jump payloads carry `seq/anchorSeq/turn/kind/surface/query` and may carry
 *    `snippet/matchStart/matchLength`; snippets are also fetched from
 *    `/session` (then `/message`) when the payload is old/short, and the search
 *    query is always kept as a last-resort needle.
 * ------------------------------------------------------------------------- */

/* ----------------------------- locale extras ------------------------------ */

Object.assign(DCS.zh, {
  'find.extra.caseShort': 'Aa',
  'find.extra.wholeShort': '全词',
  'find.extra.noMatchInRow': '已定位到目标行，但该行内没有可高亮的匹配',
  'find.extra.matchLimit': '仅高亮前 {total} 处和当前命中，其余命中仍可导航',
  'find.expanding': '正在展开折叠内容…',
  'find.expandedFallback': '命中位于折叠内容中，已定位到所在步骤，展开后可见',
  'find.toolFallback': '命中位于工具输出中，已定位到相关工具调用；完整输出可在「查看」中打开',
  'find.historyUnavailable': '当前无法读取会话历史',
  'find.inheritedFolded': '继承的历史已折叠，请展开后再查找。',
  'find.historyViewPending': '等待聊天视图更新。若提示持续出现，请重新打开聊天视图。',
  'find.foldedUnavailable': '命中仍在折叠内容中，请展开后查看。',
  'find.earlierSearching': '正在查找更早的历史…',
  'find.earlierContinue': '已暂停。再次选择上一处可继续查找。',
  'find.earlierStart': '已到达会话开头',
  'find.earlierError': '加载更早历史失败。再次选择上一处可重试。',
  'find.earlierLimited': '当前只能查找已加载的消息',
  'find.earlierReopen': '无法确认这页已更新。请重新打开聊天视图后继续查找。',
  'find.loadedNoResults': '已检查的消息中没有匹配',
  'find.historyRetry': '暂时无法加载到目标位置，请重试',
});

Object.assign(DCS.en, {
  'find.extra.caseShort': 'Aa',
  'find.extra.wholeShort': 'Word',
  'find.extra.noMatchInRow': 'Landed on the target row, but no highlightable match is in it',
  'find.extra.matchLimit': 'Highlighting the first {total} matches and the current match. All matches remain navigable.',
  'find.expanding': 'Expanding collapsed content…',
  'find.expandedFallback': 'The match is inside collapsed content; landed on its step — expand it to see the text',
  'find.toolFallback': 'The hit is inside tool output; landed on the related tool call — open “View” for the full output',
  'find.historyUnavailable': 'Conversation history is currently unavailable',
  'find.inheritedFolded': 'Expand inherited history to search earlier messages.',
  'find.historyViewPending': 'Waiting for the chat view to update. Reopen the chat view if this persists.',
  'find.foldedUnavailable': 'The match is still folded. Expand the content to view it.',
  'find.earlierSearching': 'Searching older history…',
  'find.earlierContinue': 'Paused. Select Previous again to continue searching.',
  'find.earlierStart': 'Reached the start of the conversation',
  'find.earlierError': 'Could not load older history. Select Previous again to retry.',
  'find.earlierLimited': 'Only loaded messages are searchable right now',
  'find.earlierReopen': 'Could not confirm this page updated. Reopen the chat view to continue searching.',
  'find.loadedNoResults': 'No matches in the messages checked',
  'find.historyRetry': 'Could not load the target position. Try again.',
});

/* ------------------------------- constants -------------------------------- */

/**
 * Flow roots that carry the transcript rows. The slot wrapper
 * (`[data-slot="conversation.chat.flow"]`) is a zero-sized seat in 0.2.1-rc.3
 * (the chat renders its own `[data-chat-flow]` element inside it), so both are
 * candidates and the visible one is chosen by painted area.
 */
const FIND_FLOW_SELECTOR = '[data-slot="conversation.chat.flow"], [data-chat-flow]';

/** One transcript row (official stable anchors, verified against ui-chat). */
const FIND_ROW_SELECTOR = '[data-chat-anchor-key][data-chat-turn]';

/** Highlight registry names shared with the stylesheet in 10-shared.js. */
const FIND_HIGHLIGHT_MATCH = 'dcs-find-match';
const FIND_HIGHLIGHT_CURRENT = 'dcs-find-current';

/** Patrol cadence: re-find + re-land while the host snaps its scroll position. */
const FIND_TICK_MS = 350;

/** The row must stay inside its scrollport this long before we call it landed. */
const FIND_STICK_MS = 900;

/** Total landing budget after the find bar opens (contract §5.8: 8–15s). */
const FIND_LAND_TIMEOUT_MS = 12000;

/** Waiting for the clicked session to become the main view. */
const FIND_OPEN_TIMEOUT_MS = 15000;

/** Waiting for the chat flow (and its first rows) to mount. */
const FIND_FLOW_READY_TIMEOUT_MS = 4000;

/** Debounce for typing and for DOM mutations. */
const FIND_TYPE_DEBOUNCE_MS = 90;
const FIND_MUTATION_DEBOUNCE_MS = 150;

/** How often we check for a session switch / remounted flow while open. */
const FIND_POLL_MS = 1200;

/** Hard cap on painted ranges; keeps `n/m`, highlights and navigation cheap. */
const FIND_MAX_MATCHES = 2000;

/** Toast auto-hide delay. */
const FIND_TOAST_MS = 3200;

/** How long the landed row keeps its outline. */
const FIND_FLASH_MS = 4500;

/** Needle bounds for DOM-to-index row matching. */
const FIND_NEEDLE_MIN_CHARS = 6;
const FIND_NEEDLE_MAX_CHARS = 120;

/** Row cache for `/session` hit enrichment (snippets) used to build needles. */
const FIND_NEEDLE_CACHE_LIMIT = 8;

/** How long one covered jump may wait for the authorized store to name its hit exactly. */
const FIND_SEEK_PLAN_BUDGET_MS = 2000;

/** Collapsed-content expansion: hard budget, click cap, settle delay. */
const FIND_EXPAND_BUDGET_MS = 4000;
const FIND_EXPAND_CLICK_LIMIT = 8;
const FIND_EXPAND_SETTLE_MS = 120;

/** Official chat marks foldable process groups / tool cards with this state. */
const FIND_COLLAPSED_TOGGLE_SELECTOR = '[aria-expanded="false"]';

/** Indexed kinds whose text normally sits inside a collapsed fold. */
const FIND_COLLAPSED_KINDS = new Set(['thinking', 'tool']);

/**
 * Loose-needle fallback for content the transcript never renders in full (tool
 * output/arguments often survive only as a compact preview line).
 */
const FIND_LOOSE_NEEDLE_MIN_CHARS = 6;
const FIND_LOOSE_NEEDLE_MAX_CHARS = 60;
const FIND_LOOSE_NEEDLE_LIMIT = 8;
const FIND_LOOSE_BUDGET_MS = 1500;
const FIND_LOOSE_ROW_SCAN_LIMIT = 600;

/**
 * Context needle window: this many characters on each side of the match inside
 * the hit snippet. Longer than the bare query on purpose — a common phrase
 * ("Let me") also appears in visible body text, and only the surrounding
 * context identifies the collapsed reasoning/tool occurrence.
 */
const FIND_CONTEXT_RADIUS_CHARS = 16;
const FIND_CONTEXT_NEEDLE_MIN_CHARS = 8;

/** One character class mirroring the shared `normalizeForMatch` stripping. */
const FIND_NORMALIZE_NOISE_CHAR_RE = /[\s`*_~#>|[\]()!，。：；、"'\u005c{}-]/u;

/**
 * Block-level tags used to insert a hard separator between text runs of
 * different blocks: a query never contains NUL, so it can never match across
 * a paragraph/list-item/cell boundary by accident.
 */
const FIND_BLOCK_SELECTOR =
  'p,li,pre,blockquote,h1,h2,h3,h4,h5,h6,td,th,tr,table,ul,ol,dl,dt,dd,figure,figcaption,section,article,header,footer,aside,main,nav,div,hr';

/** Extra local CSS (shared sheet already owns `.dcs-findbar*` base styles). */
const FIND_BAR_STYLE_TEXT = `
.dcs-findbar { flex-wrap: nowrap; max-width: min(560px, calc(100vw - 32px)); }
.dcs-findbar__input { width: clamp(140px, 22vw, 240px); flex: 1 1 auto; min-width: 120px; }
.dcs-findbar__button.dcs-findbar__toggle { width: auto; min-width: 28px; padding: 0 6px; font-size: 11px; font-weight: 500; letter-spacing: 0.02em; }
/* The hint/progress line lives OUTSIDE the bar's layout: absolutely positioned
   below it, so showing "输入关键词" / "无结果" never changes the bar width or
   height (it used to widen the bar and shift the close button). */
.dcs-findbar__status { position: absolute; top: calc(100% + 6px); right: 0; display: flex; align-items: center; gap: 8px; min-width: 0; max-width: min(420px, calc(100vw - 48px)); padding: 3px 8px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1)) 82%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border: 0.5px solid var(--dsw-alias-border-l3); box-shadow: var(--dsw-elevation-panel); }
.dcs-findbar__statusText { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 16px; }
.dcs-findbar__statusText[data-tone="error"] { color: var(--dsw-alias-state-error-primary, #d9534f); }
.dcs-findbar__spinner { flex: none; width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid var(--dsw-alias-border-l3); border-top-color: var(--dsw-alias-state-business-primary, #7a9bf0); animation: dcs-spin 0.9s linear infinite; }
@media (prefers-reduced-motion: reduce) { .dcs-findbar__spinner { animation: none; } }
`;

/* ---------------------------------- store --------------------------------- */

/**
 * Find-bar state. `matches` holds the live match records (row + Range); React
 * only reads `length` and `currentIndex`, so `n/m` and the painted range count
 * always come from the same array.
 */
const findBarStore = DCS.createStore({
  open: false,
  query: '',
  caseSensitive: false,
  wholeWord: false,
  status: 'idle', // idle | jumping | landed | not-found | failed
  matches: [],
  currentIndex: -1,
  message: '',
  messageParams: null,
  jumpProgress: null, // { phase: 'opening' | 'loading', seq: number | null, targetSeq: number | null }
  earlierStatus: '',
  focusToken: 0,
});

/** One transient toast rendered from the same overlay slot. */
const findBarToastStore = DCS.createStore({ id: 0, text: '', tone: 'info' });

/** Stable selectors keep `useStore` subscriptions unchanged across renders. */
const findBarSelectState = (state) => state;
const findBarSelectToast = (toast) => toast;

/** Set by `startFindBar`, cleared on plugin unload; read by the overlay. */
let findBarRuntime = null;

/* ------------------------------ overlay view ------------------------------ */

/**
 * The overlay entry: the find bar when open, the toast when one is showing.
 * Positioning is measured against `DCS.dom.conversationBox()` so the bar sits
 * in the conversation's top-right corner and never takes layout space.
 */
function FindBarOverlay(props) {
  const state = DCS.useStore(findBarStore, findBarSelectState);
  const toast = DCS.useStore(findBarToastStore, findBarSelectToast);
  const runtime = findBarRuntime;
  const t = props && typeof props.t === 'function' ? props.t : DCS.t;

  const [position, setPosition] = React.useState({ right: 16, top: 16 });

  /** Recompute the fixed offsets from the live conversation rectangle. */
  const measure = () => {
    const box = DCS.dom.conversationBox();
    const viewportWidth = window.innerWidth || 0;
    const next = box
      ? {
          right: Math.max(12, Math.round(viewportWidth - box.right + 16)),
          top: Math.max(12, Math.round(box.top + 12)),
        }
      : { right: 16, top: 16 };
    setPosition((previous) =>
      previous.right === next.right && previous.top === next.top ? previous : next,
    );
  };

  // Mount: measure once, again after the first layout frames, on window resize
  // and whenever the conversation view resizes (sidebar/rightbar changes).
  React.useEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    let observer = null;
    const observeView = () => {
      const view = DCS.dom.mainScroll() || DCS.dom.flowRoot();
      if (!view || typeof ResizeObserver !== 'function') return;
      if (observer) observer.disconnect();
      observer = new ResizeObserver(() => measure());
      observer.observe(view);
    };
    observeView();
    const timers = [
      setTimeout(() => {
        observeView();
        measure();
      }, 120),
      setTimeout(measure, 500),
    ];
    return () => {
      window.removeEventListener('resize', onResize);
      if (observer) observer.disconnect();
      for (const timer of timers) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Opening (or pressing Cmd+F while open) re-measures and focuses the input.
  React.useEffect(() => {
    if (!state.open) return;
    measure();
    if (!findBarRuntime) return;
    const input = findBarRuntime.getInputElement();
    if (!input) return;
    DCS.dom.focus(input);
    try {
      input.select();
    } catch (error) {
      DCS.log.debug('select find input failed', error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.open, state.focusToken]);

  if (!runtime) return null;

  const h = React.createElement;
  const children = [];

  if (state.open) {
    const query = String(state.query || '');
    const hasQuery = query.trim() !== '';
    const total = state.matches.length;
    const current = state.currentIndex >= 0 ? state.currentIndex + 1 : 0;
    const countText = !hasQuery || total === 0 ? t('find.zero') : t('find.count', { current, total });
    const jumping = state.status === 'jumping';
    const canGoEarlier = !jumping && hasQuery && state.message !== 'find.historyViewPending' && state.message !== 'find.historyUnavailable';
    const canGoLater = !jumping && (total > 0 || state.earlierStatus === 'find.earlierSearching');

    let statusText = '';
    let statusTone = '';
    let showCancel = false;
    if (jumping) {
      const progress = state.jumpProgress;
      if (!progress) statusText = t('jump.loading');
      else if (progress.phase === 'opening') statusText = t('jump.opening');
      else if (progress.phase === 'expanding') statusText = t('find.expanding');
      else if (typeof progress.seq === 'number') statusText = t('find.loadingProgress', { seq: progress.seq });
      else statusText = t('jump.loading');
      showCancel = true;
    } else if (state.earlierStatus) {
      statusText = t(state.earlierStatus);
      if (state.earlierStatus === 'find.earlierError') statusTone = 'error';
    } else if (state.message) {
      statusText = t(state.message, state.messageParams || undefined);
      if (state.message === 'find.notFound' || state.message === 'find.failed') statusTone = 'error';
    }

    const icon = (path) =>
      h(
        'svg',
        {
          width: 14,
          height: 14,
          viewBox: '0 0 16 16',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('path', {
          d: path,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );

    const button = (options) =>
      h(
        'button',
        {
          type: 'button',
          className: 'dcs-findbar__button' + (options.extraClass ? ' ' + options.extraClass : ''),
          title: options.title,
          'aria-label': options.title,
          'data-active': options.active === true ? 'true' : undefined,
          'aria-pressed': options.pressed,
          disabled: options.disabled === true,
          onClick: options.onClick,
        },
        options.children,
      );

    children.push(
      h('style', { key: 'findbar-style' }, FIND_BAR_STYLE_TEXT),
      h(
        'div',
        {
          key: 'findbar',
          ref: (node) => runtime.setBarElement(node),
          className: 'dcs-findbar dcs-root',
          role: 'search',
          'aria-label': t('find.label'),
          'data-jumping': jumping ? 'true' : undefined,
          style: { right: position.right + 'px', top: position.top + 'px' },
        },
        h('input', {
          ref: (node) => runtime.setInputElement(node),
          className: 'dcs-findbar__input',
          type: 'text',
          value: query,
          placeholder: t('find.placeholder'),
          'aria-label': t('find.label'),
          autoComplete: 'off',
          autoCorrect: 'off',
          spellCheck: false,
          onChange: (event) => runtime.setQuery(event.target.value),
          onCompositionStart: () => runtime.setComposing(true),
          onCompositionEnd: () => runtime.setComposing(false),
        }),
        h(
          'span',
          {
            className: 'dcs-findbar__count',
            title: t('find.searchScope'),
            'aria-live': 'polite',
          },
          countText,
        ),
        button({
          title: t('find.prev'),
          disabled: !canGoEarlier,
          onClick: () => runtime.navigate(-1),
          children: icon('M4 10.5 8 6l4 4.5'),
        }),
        button({
          title: t('find.next'),
          disabled: !canGoLater,
          onClick: () => runtime.navigate(1),
          children: icon('M4 5.5 8 10l4-4.5'),
        }),
        h('span', { className: 'dcs-findbar__divider', 'aria-hidden': 'true' }),
        button({
          title: t('find.caseSensitive'),
          extraClass: 'dcs-findbar__toggle',
          active: state.caseSensitive,
          pressed: state.caseSensitive,
          disabled: jumping,
          onClick: () => runtime.toggleOption('caseSensitive'),
          children: t('find.extra.caseShort'),
        }),
        button({
          title: t('find.wholeWord'),
          extraClass: 'dcs-findbar__toggle',
          active: state.wholeWord,
          pressed: state.wholeWord,
          disabled: jumping,
          onClick: () => runtime.toggleOption('wholeWord'),
          children: t('find.extra.wholeShort'),
        }),
        h('span', { className: 'dcs-findbar__divider', 'aria-hidden': 'true' }),
        button({
          title: t('find.close'),
          onClick: () => runtime.close(),
          children: icon('M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5'),
        }),
        statusText
          ? h(
              'div',
              { key: 'status', className: 'dcs-findbar__status', role: 'status', 'aria-live': 'polite' },
              jumping || state.earlierStatus === 'find.earlierSearching'
                ? h('span', { className: 'dcs-findbar__spinner', 'aria-hidden': 'true' })
                : null,
              h(
                'span',
                {
                  className: 'dcs-findbar__statusText',
                  'data-tone': statusTone || undefined,
                },
                statusText,
              ),
              showCancel
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'dcs-findbar__cancel',
                      onClick: () => runtime.cancelJump(),
                    },
                    t('find.cancel'),
                  )
                : null,
            )
          : null,
      ),
    );
  }

  if (toast && toast.text) {
    children.push(
      h(
        'div',
        {
          key: 'toast',
          className: 'dcs-toast dcs-root',
          'data-tone': toast.tone || 'info',
          role: 'status',
          'aria-live': 'polite',
          style: {
            right: position.right + 'px',
            top: position.top + (state.open ? 84 : 0) + 'px',
          },
        },
        toast.text,
      ),
    );
  }

  return children.length ? h(React.Fragment, null, children) : null;
}

/* ----------------------------- find bar runtime --------------------------- */

/**
 * Start the find bar and the jump engine; called once from apply().
 * @param ctx - client root context.
 */
DCS.startFindBar = function startFindBar(ctx) {
  if (findBarRuntime !== null) {
    DCS.log.warn('find bar already started; ignoring duplicate start');
    return null;
  }

  /* ------------------------------ local state ----------------------------- */

  let previousFocus = null;
  let inputElement = null;
  let barElement = null;
  let currentRecords = [];
  let composing = false;

  let observer = null;
  let observedFlow = null;
  let observedRegion = null;
  let observedSessionId = null;
  let observedHistory = null;
  let stopSessionObservation = null;
  let stopHistoryObservation = null;
  let stopChatObservation = null;
  let chatCache = new WeakMap();
  let pendingReveal = null;
  let pollTimer = null;
  let scanTimer = null;
  let toastTimer = null;
  let toastSerial = 0;

  let activeJump = null;
  let jumpSerial = 0;
  let flashElement = null;
  let flashDispose = null;

  const needleCache = new Map();
  let highlightSupport = null;
  let paintedRecords = null;
  const historyPager = dcsCreateHistoryPager(ctx);
  let earlierRun = null;
  let rowCache = new WeakMap();
  let rowCacheScope = '';
  let uncertainPage = false;
  let earlierEvidence = null;
  let checkedWindow = null;
  let uncertainAttempts = 0;
  let domRevision = 0;
  let affectedDom = new WeakMap();
  let scanGeneration = 0;
  let scanPending = false;
  const earlierDomWaiters = new Set();
  const historyDom = new WeakMap();
  const flowHistory = new WeakMap();

  /* ------------------------------- utilities ------------------------------ */

  function t(key, params) {
    try {
      return typeof DCS.t === 'function' ? DCS.t(key, params) : key;
    } catch (error) {
      return key;
    }
  }

  function getState() {
    return findBarStore.getSnapshot();
  }

  function patchState(patch) {
    findBarStore.update((state) => ({ ...state, ...patch }));
  }

  function currentSessionId() {
    try {
      return DCS.sessions.currentSessionId(ctx);
    } catch (error) {
      return null;
    }
  }

  function errorText(error) {
    if (!error) return 'unknown error';
    if (typeof error === 'string') return error;
    if (error instanceof Error) return error.message || error.name;
    return String(error);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function numberOrNull(value) {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  }

  function normalizeForMatch(value) {
    if (typeof DCS.normalizeForMatch === 'function') return DCS.normalizeForMatch(value);
    return String(value == null ? '' : value).replace(/[\s`*_~#>|[\]()!，。：；、"'{}\\-]+/gu, '');
  }

  /** A needle for DOM-to-index matching: no markdown/whitespace noise, bounded. */
  function normalizeNeedle(value) {
    const cleaned = String(value == null ? '' : value)
      .replace(/\u2026/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned === '') return '';
    return normalizeForMatch(cleaned).slice(0, FIND_NEEDLE_MAX_CHARS);
  }

  /** Collapse every whitespace run in the query, matching how rows are folded. */
  function normalizeQueryText(value) {
    return String(value == null ? '' : value)
      .replace(/\u0000/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ----------------------------- toast handling --------------------------- */

  function showToast(payload) {
    const source = typeof payload === 'string' ? { text: payload } : payload || {};
    const text = typeof source.text === 'string' ? source.text : '';
    if (text === '') return;
    const tone = source.tone === 'error' ? 'error' : source.tone === 'warn' ? 'warn' : 'info';
    toastSerial += 1;
    const id = toastSerial;
    findBarToastStore.set({ id, text, tone });
    if (toastTimer !== null) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastTimer = null;
      findBarToastStore.set({ id, text: '', tone: 'info' });
    }, FIND_TOAST_MS);
  }

  function clearToast() {
    if (toastTimer !== null) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    findBarToastStore.set({ id: ++toastSerial, text: '', tone: 'info' });
  }

  /* ------------------------------- highlight ------------------------------ */

  function highlightApi() {
    if (highlightSupport === null) {
      highlightSupport =
        typeof CSS !== 'undefined' &&
        CSS !== null &&
        typeof CSS.highlights === 'object' &&
        CSS.highlights !== null &&
        typeof Highlight === 'function';
      if (!highlightSupport) {
        DCS.log.info(
          'CSS Custom Highlight API is unavailable; the find bar will scroll to matches without painting them',
        );
      }
    }
    return highlightSupport;
  }

  function clearHighlights() {
    paintedRecords = null;
    if (!highlightApi()) return;
    try {
      CSS.highlights.delete(FIND_HIGHLIGHT_MATCH);
      CSS.highlights.delete(FIND_HIGHLIGHT_CURRENT);
    } catch (error) {
      DCS.log.debug('clear find highlights failed', error);
    }
  }

  function paintHighlights(records, current) {
    if (!highlightApi()) return;
    try {
      if (paintedRecords !== records) {
        if (records.length > 0) {
          const ranges = [];
          for (const record of records) {
            const range = record.range;
            if (range) ranges.push(range);
            if (ranges.length >= FIND_MAX_MATCHES) break;
          }
          CSS.highlights.set(FIND_HIGHLIGHT_MATCH, new Highlight(...ranges));
        } else {
          CSS.highlights.delete(FIND_HIGHLIGHT_MATCH);
        }
        paintedRecords = records;
      }
      const currentRange = current?.range;
      if (currentRange) {
        CSS.highlights.set(FIND_HIGHLIGHT_CURRENT, new Highlight(currentRange));
      } else {
        CSS.highlights.delete(FIND_HIGHLIGHT_CURRENT);
      }
    } catch (error) {
      DCS.log.warn('paint find highlights failed', error);
    }
  }

  /* ------------------------------- row flash ------------------------------ */

  function clearFlash() {
    if (flashDispose !== null) {
      try {
        flashDispose();
      } catch (error) {
        DCS.log.debug('flash dispose failed', error);
      }
      flashDispose = null;
    }
    if (flashElement !== null) {
      DCS.dom.clearRowFlash(flashElement);
      flashElement = null;
    }
  }

  function flashRow(row) {
    clearFlash();
    flashElement = row;
    flashDispose = DCS.dom.flashRow(row, FIND_FLASH_MS);
  }

  /* ---------------------------- transcript DOM ---------------------------- */

  /**
   * The mounted transcript of the session view that is actually visible.
   *
   * Use the main session's marker when the host provides it. The slot wrapper
   * can be zero-sized, so prefer the largest painted flow, then a flow with
   * rendered rows.
   */
  function mountedFlow(sessionId) {
    const all = DCS.dom.flowCandidates();
    // ChatView keeps the live flow behind its independent history region.
    // Resolve that flow first to verify the binding for both views.
    const live = all.filter((element) => dcsVirtualFlow(element) && element.isConnected
      && !element.closest('[data-chat-history-region]')
      && element.closest('[data-conversation-session]')?.getAttribute('data-conversation-session') === sessionId);
    if (live.length) return live.find((flow) => !flow.closest('[hidden]')) ?? live[0];
    const candidates = all.filter((element) => !element.parentElement?.closest(FIND_FLOW_SELECTOR));
    const scoped = candidates.filter((element) => element.closest('[data-conversation-session]'));
    const flows = scoped.length > 0
      ? scoped.filter((element) => element.closest('[data-conversation-session]').getAttribute('data-conversation-session') === sessionId)
      : candidates;
    let best = null;
    let bestArea = 0;
    for (const element of flows) {
      if (!element.isConnected) continue;
      const rect = element.getBoundingClientRect();
      const area = Math.max(0, rect.width) * Math.max(0, rect.height);
      if (area > bestArea) {
        best = element;
        bestArea = area;
      }
    }
    if (best !== null) return best;
    for (const element of flows) {
      if (element.isConnected && Array.from(element.querySelectorAll(FIND_ROW_SELECTOR)).some((row) => DCS.dom.isRendered(row))) return element;
    }
    return scoped.length === 0 ? flows[0] ?? null : null;
  }

  // Older Chat roots expose no commit markers. A partial or stale marker must
  // never fall back to the legacy assumption that a fresh mount is readable.
  function historyCommit(flow, sessionId, history, renderedHistory) {
    const { chatHistorySession, chatHistoryEpoch, chatHistoryBinding } = flow.dataset;
    if (dcsVirtualFlow(flow) && (!chatHistoryBinding || flow.dataset.chatFlow === undefined
      || !['confirmed', 'cached'].includes(history.availability))) return false;
    if (chatHistorySession === undefined && chatHistoryEpoch === undefined && chatHistoryBinding === undefined) return null;
    if (!history.binding || !Number.isSafeInteger(history.epoch) || history.epoch < 0 || chatHistorySession !== sessionId
      || chatHistoryEpoch !== String(history.epoch)
      || flow.closest('[data-conversation-session]')?.getAttribute('data-conversation-session') !== sessionId) return false;
    try {
      const assembled = ctx.uiConversation?.binding(history.binding).snapshot.getSnapshot().history;
      if (assembled?.bindingId === undefined && chatHistoryBinding === undefined) {
        return !renderedHistory || renderedHistory.binding === history.binding;
      }
      return !!chatHistoryBinding && assembled?.bindingId === chatHistoryBinding && assembled.historyEpoch === history.epoch;
    } catch (error) {
      // The binding may disappear between the Session read and view teardown.
      DCS.log.debug('Conversation history binding unavailable', error);
      return false;
    }
  }

  function activeFlow() {
    const sessionId = currentSessionId();
    const history = dcsReadSessionHistory(ctx, sessionId);
    const flow = mountedFlow(sessionId);
    const renderedHistory = flow && flowHistory.get(flow);
    if (!history.binding || !history.snapshot) {
      if (!flow || renderedHistory || historyCommit(flow, sessionId, history, renderedHistory) !== null) return null;
      return flow;
    }
    const previous = historyDom.get(history.binding);
    const foreign = renderedHistory && !dcsSameHistory(renderedHistory, history);
    if (!previous || previous.epoch !== history.epoch || history.availability === 'unavailable' || foreign) {
      const blocked = previous?.blocked ?? new Set();
      if (previous?.flow) blocked.add(previous.flow);
      // A different mounted flow is evidence only once the previous one has
      // detached. If the previous identity is unknown, quarantine this root.
      if (flow && (foreign || history.availability === 'unavailable'
        || (previous && (!previous.flow || previous.flow.isConnected)))) blocked.add(flow);
      historyDom.set(history.binding, { epoch: history.epoch, flow, blocked });
    }
    const record = historyDom.get(history.binding);
    if (history.availability === 'unavailable' || !flow) return null;
    const committed = historyCommit(flow, sessionId, history, renderedHistory);
    if (committed === false) {
      record.blocked.add(flow);
      return null;
    }
    if (record.blocked.size > 0) {
      // Only the exact committed Chat can resume in place. An unmarked
      // replacement still has to wait for the old root to detach.
      for (const old of record.blocked) {
        if (old.isConnected && !(committed && old === flow)) return null;
      }
      if (flow.closest('[data-conversation-session]')?.getAttribute('data-conversation-session') !== sessionId) return null;
      record.blocked.clear();
    }
    record.flow = flow;
    flowHistory.set(flow, { binding: history.binding, epoch: history.epoch });
    return flow;
  }

  function renderedRowsForTurn(flow, turn) {
    const rows = [];
    if (!flow || !Number.isFinite(turn)) return rows;
    const all = flow.querySelectorAll(FIND_ROW_SELECTOR);
    for (const row of all) {
      const value = Number(row.dataset.chatTurn);
      if (!Number.isFinite(value) || value !== turn) continue;
      if (!DCS.dom.isRendered(row)) continue;
      rows.push(row);
    }
    return rows;
  }

  function pickDeepest(elements) {
    let best = null;
    let bestDepth = -1;
    for (const element of elements) {
      let depth = 0;
      for (let node = element.parentElement; node !== null; node = node.parentElement) depth += 1;
      if (depth > bestDepth) {
        best = element;
        bestDepth = depth;
      }
    }
    return best;
  }

  /** How well one row's flow kind matches the indexed hit kind (0 = unknown). */
  function rowKindScore(row, kind) {
    const flowKind = row && row.dataset ? row.dataset.chatFlowKind || '' : '';
    if (flowKind === '') return 0;
    if (kind === 'user') return flowKind === 'user' || flowKind === 'steering' ? 2 : 0;
    if (kind === 'assistant' || kind === 'thinking') {
      return flowKind === 'assistant-step' ? 2 : flowKind === 'turn-process' ? 1 : 0;
    }
    if (kind === 'tool') {
      if (flowKind === 'tool-call' || flowKind === 'tool-result' || flowKind === 'tool') return 2;
      return flowKind === 'assistant-step' ? 1 : 0;
    }
    return 0;
  }

  /** Prefer rows of the hit kind, then the deepest (leaf) row in DOM order. */
  function pickBestRow(rows, kind) {
    if (!rows || rows.length === 0) return null;
    const preferred = kind ? rows.filter((row) => rowKindScore(row, kind) > 0) : [];
    return pickDeepest(preferred.length > 0 ? preferred : rows);
  }

  /** Fallback: the best-shaped row of the hit's turn when no text matched. */
  function pickFallbackRow(turnRows, kind) {
    if (!turnRows || turnRows.length === 0) return null;
    const preferred = kind ? turnRows.filter((row) => rowKindScore(row, kind) > 0) : [];
    return pickDeepest(preferred.length > 0 ? preferred : turnRows);
  }

  /**
   * Text that is actually painted in a row: `textContent` would also see text
   * inside collapsed (`hidden="until-found"`) folds, which the reader cannot
   * see and the find bar does not scan. Uses the same visible-node walk as the
   * match engine.
   */
  function rowVisibleText(row) {
    if (!row) return '';
    try {
      return normalizeForMatch(collapsePreview(collectRowRaw(row)));
    } catch (error) {
      return normalizeForMatch(row.textContent || '');
    }
  }

  function rowTextIncludes(row, needle, caseSensitive) {
    if (!row || !needle) return false;
    const text = rowVisibleText(row);
    if (text === '') return false;
    if (caseSensitive) return text.includes(needle);
    return text.toLowerCase().includes(needle.toLowerCase());
  }

  /** Find any deepest rendered anchor whose text contains the query. */
  function findAnchorByQuery(query, caseSensitive) {
    const wanted = normalizeForMatch(normalizeQueryText(query));
    if (wanted === '') return null;
    const flow = activeFlow();
    if (!flow) return null;
    const anchors = flow.querySelectorAll('[data-chat-anchor-key]');
    let best = null;
    let bestDepth = -1;
    for (const element of anchors) {
      if (!DCS.dom.isRendered(element)) continue;
      if (!rowTextIncludes(element, wanted, caseSensitive)) continue;
      let depth = 0;
      for (let node = element.parentElement; node !== null; node = node.parentElement) depth += 1;
      if (depth > bestDepth) {
        best = element;
        bestDepth = depth;
      }
    }
    return best;
  }

  /**
   * Resolve the jump target row inside the loaded transcript.
   * Priority (contract §5.5): needles inside the hit's turn, query inside the
   * hit's turn, needles anywhere, query anywhere, then the best turn row.
   * @returns `{ row, matched }` or null; `matched === false` means only the
   *   turn was found (the exact message text is not rendered).
   */
  function resolveTargetRow(hit, needleSet) {
    const flow = activeFlow();
    if (!flow) return null;
    const turn = numberOrNull(hit.turn);
    const caseSensitive = hit.caseSensitive === true;
    const queryText = normalizeQueryText(getState().query);
    const queryNeedle = normalizeForMatch(queryText);
    const targetAnchorSeq = numberOrNull(hit.anchorSeq);
    const targetSeq = targetAnchorSeq !== null ? targetAnchorSeq : numberOrNull(hit.seq);
    const ordered = orderedNeedles(needleSet);

    const turnRows = turn === null ? [] : renderedRowsForTurn(flow, turn);
    if (turnRows.length > 0) {
      for (const needle of ordered) {
        const candidates = turnRows.filter((row) => rowTextIncludes(row, needle, caseSensitive));
        const row = pickBestRow(candidates, hit.kind);
        if (row) return { row, matched: true };
      }
      if (queryNeedle !== '') {
        const candidates = turnRows.filter((row) => rowTextIncludes(row, queryNeedle, caseSensitive));
        const row = pickBestRow(candidates, hit.kind);
        if (row) return { row, matched: true };
      }
      const fallback = pickFallbackRow(turnRows, hit.kind);
      if (fallback) return { row: fallback, matched: false };
      return null;
    }

    // The indexed turn is absent. If the loaded window already covers the
    // target seq, the turn number is stale/mismatched (seeded or migrated
    // logs) — fall back to needle/query search instead of waiting forever.
    if (turn !== null && !windowCoversSeq(hit, targetSeq)) return null;
    for (const needle of ordered) {
      const row = DCS.dom.findAnchorByNeedle(needle, flow);
      if (row) return { row, matched: true };
    }
    if (queryNeedle !== '' && queryNeedle.length >= 2) {
      const row = findAnchorByQuery(queryText, caseSensitive);
      if (row) return { row, matched: true };
    }
    return null;
  }

  /**
   * Locate the row that contains the *context* needle (the tighter needle built
   * from the hit snippet). Unlike `resolveTargetRow` it never falls back to the
   * search query or to an arbitrary row of the turn: collapse expansion needs
   * to know whether the precise target text is visible yet.
   */
  function locateNeedleRows(hit, needles, excludeRow) {
    if (!Array.isArray(needles) || needles.length === 0) return null;
    const flow = activeFlow();
    if (!flow) return null;
    const turn = numberOrNull(hit.turn);
    const caseSensitive = hit.caseSensitive === true;
    const targetAnchorSeq = numberOrNull(hit.anchorSeq);
    const targetSeq = targetAnchorSeq !== null ? targetAnchorSeq : numberOrNull(hit.seq);
    const excluded = (row) => row === excludeRow;

    const turnRows = turn === null ? [] : renderedRowsForTurn(flow, turn);
    if (turnRows.length > 0) {
      for (const needle of needles) {
        const candidates = turnRows.filter((row) => !excluded(row) && rowTextIncludes(row, needle, caseSensitive));
        const row = pickBestRow(candidates, hit.kind);
        if (row) return { row, matched: true };
      }
      return null;
    }
    if (turn !== null && !windowCoversSeq(hit, targetSeq)) return null;
    for (const needle of needles) {
      const row = DCS.dom.findAnchorByNeedle(needle, flow);
      if (row && !excluded(row)) return { row, matched: true };
    }
    return null;
  }

  function locateContextRow(hit, needleSet) {
    const context = needleSet && Array.isArray(needleSet.context) ? needleSet.context : [];
    if (context.length === 0) return null;
    return locateNeedleRows(hit, context, null);
  }

  /** Needle set for one jump: tight context needles first, loose ones as fallback. */
  function emptyNeedleSet() {
    return { context: [], fallback: [] };
  }

  function orderedNeedles(needleSet) {
    if (!needleSet) return [];
    const context = Array.isArray(needleSet.context) ? needleSet.context : [];
    const fallback = Array.isArray(needleSet.fallback) ? needleSet.fallback : [];
    return context.concat(fallback);
  }

  /** Whether the loaded history window already covers the target seq. */
  function windowCoversSeq(hit, targetSeq) {
    if (targetSeq === null || !hit || typeof hit.sessionId !== 'string') return false;
    return dcsJumpCoverage(dcsReadHistoryWindow(ctx, hit.sessionId), targetSeq) === 'covered';
  }

  function rowLandedInPort(row) {
    if (!row || !row.isConnected || !DCS.dom.isRendered(row)) return false;
    const rect = row.getBoundingClientRect();
    const port = DCS.dom.rowScrollPort(row);
    if (!port || port === document.scrollingElement) {
      const viewport = window.innerHeight || 0;
      return rect.top >= -40 && rect.top <= Math.max(0, viewport - 40);
    }
    const portRect = port.getBoundingClientRect();
    const relative = rect.top - portRect.top;
    return relative >= -40 && relative <= Math.max(40, port.clientHeight - 40);
  }

  // Send only the authorized address. The host owns mounting and outer folds.
  function requestSeat(flow, target, controller) {
    const live = activeFlow();
    if (controller.signal.aborted || !dcsVirtualFlow(flow) || (live !== flow && dcsChatRegion(live)?.root !== flow)) return;
    const { chatHistorySession: sessionId, chatHistoryBinding: bindingId, chatHistoryEpoch } = flow.dataset;
    flow.dispatchEvent(new CustomEvent('dsh:chat-reveal', {
      bubbles: true,
      detail: { key: target.key, groupPart: target.groupPart, sessionId, bindingId,
        historyEpoch: Number(chatHistoryEpoch), signal: controller.signal },
    }));
  }

  function cancelReveal() {
    pendingReveal?.abort();
    pendingReveal = null;
  }

  function revealChatRecord(record, align) {
    const flow = activeFlow();
    if (!dcsVirtualFlow(flow)) return false;
    const history = flowHistory.get(flow);
    const controller = new AbortController();
    const clicked = new Set();
    const deadline = Date.now() + FIND_EXPAND_BUDGET_MS;
    const intent = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let requested = false;
    let timer;
    pendingReveal = controller;
    for (const type of intent) window.addEventListener(type, cancelReveal, true);
    controller.signal.addEventListener('abort', () => {
      clearTimeout(timer);
      for (const type of intent) window.removeEventListener(type, cancelReveal, true);
    }, { once: true });
    const check = () => {
      if (controller.signal.aborted) return;
      if (!getState().open || !sameMatch(record, currentRecord()) || activeFlow() !== flow
        || !dcsSameHistory(history, flowHistory.get(flow))) return cancelReveal();
      const region = record.region && dcsChatRegion(flow);
      if (record.region && record.region !== region?.root) {
        cancelReveal();
        rescan({ keepUnselected: true });
        return;
      }
      const root = record.region ?? flow;
      const chat = region?.chat ?? dcsReadHistoryWindow(ctx, currentSessionId()).chat;
      const node = chat?.nodes?.get(record.key);
      const state = getState();
      if (!modelMatches(node, state, findScope(state)).some((match) => sameMatch(match, record))) return cancelReveal();
      const row = dcsChatSeat(chatSeats(root), node, record.groupPart);
      if (!row && !requested) {
        requested = true;
        requestSeat(root, record, controller);
      } else if (row && !dcsOpenChatDetail(row, record, clicked)) {
        const matches = cachedRowMatches(row, state, findScope(state), record);
        const match = matches[record.occurrence];
        if (match || (row.childNodes.length && Date.now() >= deadline)) {
          cancelReveal();
          if (row !== record.row || !record.range || clicked.size) rescan({ previousRecord: record });
          if (!match) patchState({ message: node.kind === 'tool-call' ? 'find.toolFallback' : 'find.extra.noMatchInRow', messageParams: null });
          DCS.dom.revealRange(match?.range, row, { align, recorrect: false });
          return;
        }
      }
      if (controller.signal.aborted) return;
      if (Date.now() >= deadline) {
        cancelReveal();
        patchState({ message: row ? 'find.extra.noMatchInRow' : 'find.historyRetry', messageParams: null });
        return;
      }
      timer = setTimeout(check, 50);
    };
    check();
    return true;
  }

  function revealRecord(record, align) {
    cancelReveal();
    if (!record) return false;
    try {
      if (record.key) return revealChatRecord(record, align);
      return DCS.dom.revealRange(record.range, record.row, { align: align === 'top' ? 'top' : 'auto' });
    } catch (error) {
      DCS.log.debug('revealRange failed', error);
      return false;
    }
  }

  /* --------------------------- match scan engine -------------------------- */

  const FIND_SPACE_CODES = new Set([
    0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x20, 0x85, 0xa0, 0x1680, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000,
  ]);

  function isSpaceCode(code) {
    if (FIND_SPACE_CODES.has(code)) return true;
    return code >= 0x2000 && code <= 0x200a;
  }

  /** Walker over the text nodes of one row, keeping whitespace-only nodes. */
  function createRowWalker(row, target) {
    const scope = target && dcsChatDetail(row, target);
    const calls = target?.callId !== undefined;
    const response = target?.groupPart === 'response' && !row.dataset.chatGroupPart;
    return document.createTreeWalker(scope ?? row, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest('[hidden]')) return NodeFilter.FILTER_REJECT;
        if (target && !scope) return NodeFilter.FILTER_REJECT;
        if (response && parent.closest('[data-variant="think"]')) return NodeFilter.FILTER_REJECT;
        if (calls && scope !== row && parent.closest('[data-chat-call-id]') !== scope) return NodeFilter.FILTER_REJECT;
        if (target?.groupPart === 'reasoning' && parent.closest('[data-disclosure-header]')) return NodeFilter.FILTER_REJECT;
        const rootClass = DCS.CLASS && DCS.CLASS.root ? DCS.CLASS.root : 'dcs-root';
        if (parent.closest('.' + rootClass)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
  }

  function blockElementOf(node) {
    const parent = node.parentElement;
    if (!parent) return null;
    return parent.closest(FIND_BLOCK_SELECTOR);
  }

  /**
   * Flatten one row into a raw string; a NUL marks a block boundary so a
   * query can never match across paragraphs (the query never contains NUL).
   */
  function collectRowRaw(row, part) {
    const walker = createRowWalker(row, part);
    let raw = '';
    let block = null;
    let hasBlock = false;
    let node = walker.nextNode();
    while (node) {
      const value = node.nodeValue;
      if (value) {
        const nextBlock = blockElementOf(node);
        if (hasBlock && nextBlock !== block) raw += '\u0000';
        raw += value;
        block = nextBlock;
        hasBlock = true;
      }
      node = walker.nextNode();
    }
    return raw;
  }

  /**
   * Collapse whitespace runs to one space, keeping NUL block separators.
   * With `withMap`, also return a per-character map back to raw offsets.
   */
  function collapseRowRaw(raw, withMap) {
    const parts = [];
    const map = withMap ? [] : null;
    let index = 0;
    let inRun = false;
    while (index < raw.length) {
      const code = raw.charCodeAt(index);
      if (code === 0) {
        parts.push('\u0000');
        if (map) map.push(index);
        inRun = false;
        index += 1;
        continue;
      }
      if (isSpaceCode(code)) {
        if (!inRun) {
          parts.push(' ');
          if (map) map.push(index);
          inRun = true;
        }
        index += 1;
        continue;
      }
      inRun = false;
      parts.push(raw.charAt(index));
      if (map) map.push(index);
      index += 1;
    }
    return { text: parts.join(''), map };
  }

  /** Second walk of a row: text nodes plus raw offset bookkeeping. */
  function collectRowSegments(row, part) {
    const walker = createRowWalker(row, part);
    const nodes = [];
    const starts = [];
    const ends = [];
    let raw = '';
    let block = null;
    let hasBlock = false;
    let node = walker.nextNode();
    while (node) {
      const value = node.nodeValue;
      if (value) {
        const nextBlock = blockElementOf(node);
        if (hasBlock && nextBlock !== block) raw += '\u0000';
        block = nextBlock;
        hasBlock = true;
        starts.push(raw.length);
        raw += value;
        ends.push(raw.length);
        nodes.push(node);
      }
      node = walker.nextNode();
    }
    if (nodes.length === 0) return null;
    return { nodes, starts, ends, raw };
  }

  function locateStartSegment(segments, rawIndex) {
    let low = 0;
    let high = segments.starts.length - 1;
    while (low <= high) {
      const middle = (low + high) >> 1;
      const start = segments.starts[middle];
      const end = segments.ends[middle];
      if (rawIndex < start) high = middle - 1;
      else if (rawIndex >= end) low = middle + 1;
      else return middle;
    }
    return -1;
  }

  function createMatchRange(segmentInfo, rawStart, rawEndExclusive) {
    const startSegment = locateStartSegment(segmentInfo, rawStart);
    if (startSegment < 0) return null;
    const endProbe = Math.max(rawStart, rawEndExclusive - 1);
    const endSegment = locateStartSegment(segmentInfo, endProbe);
    if (endSegment < 0) return null;
    const startNode = segmentInfo.nodes[startSegment];
    const endNode = segmentInfo.nodes[endSegment];
    const startOffset = rawStart - segmentInfo.starts[startSegment];
    const endOffset = rawEndExclusive - segmentInfo.starts[endSegment];
    if (startOffset < 0 || endOffset < 0) return null;
    try {
      const range = document.createRange();
      range.setStart(startNode, startOffset);
      range.setEnd(endNode, endOffset);
      return range;
    } catch (error) {
      return null;
    }
  }

  /** Leaf rows only: rows nesting another anchored turn row are containers. */
  function leafFlowRows(flow) {
    if (!flow) return [];
    const rows = [];
    const all = flow.querySelectorAll(FIND_ROW_SELECTOR);
    for (const row of all) {
      if (row.querySelector(FIND_ROW_SELECTOR) !== null) continue;
      rows.push(row);
    }
    return rows;
  }

  /**
   * Fast prefilter collapse: fold whitespace runs to one space but keep the NUL
   * block separators. Native regex, no offset map.
   */
  function collapsePreview(raw) {
    return raw.replace(/[^\S\u0000]+/gu, ' ');
  }

  function scanRow(row, needle, matchOptions, part) {
    if (!DCS.dom.isRendered(row)) return [];
    const preview = collapsePreview(collectRowRaw(row, part));
    const fold = (value) => matchOptions.caseSensitive ? value : DCS.foldCase(value);
    if (!fold(preview).includes(fold(needle))) return [];
    const segments = collectRowSegments(row, part);
    if (!segments) return [];
    const collapsed = collapseRowRaw(segments.raw, true);
    const records = [];
    for (const match of DCS.findMatches(collapsed.text, needle, matchOptions)) {
      const rawStart = collapsed.map[match.start];
      const rawLast = collapsed.map[match.start + match.length - 1];
      if (typeof rawStart !== 'number' || typeof rawLast !== 'number') continue;
      records.push({
        row, rawStart, rawText: segments.raw, rowKey: row.dataset.chatAnchorKey || '',
        get range() { return createMatchRange(segments, rawStart, rawLast + 1); },
      });
    }
    return records;
  }

  function findScope(state) {
    return JSON.stringify([state.query, state.caseSensitive, state.wholeWord]);
  }

  function cachedRowMatches(row, state, scope = findScope(state), part) {
    if (rowCacheScope !== scope) {
      rowCacheScope = scope;
      rowCache = new WeakMap();
    }
    const cache = rowCache.get(row) ?? new Map();
    const key = part?.rowKey;
    if (!cache.has(key)) {
      cache.set(key, scanRow(row, normalizeQueryText(state.query), state, part));
      rowCache.set(row, cache);
    }
    return cache.get(key);
  }

  function markdownText(source) {
    const blocks = markdownDocument(source);
    return blocks?.map(([, tokens]) => tokens.map((token) => typeof token === 'string' ? token : token[1]).join('')).join('\0') ?? source;
  }

  // Cache only immutable model matches. A Range belongs to a mounted seat and
  // must be resolved again after recycling, even if the model didn't change.
  function modelMatches(node, state, scope) {
    if (node?.visibility !== 'visible') return [];
    const previous = chatCache.get(node);
    if (previous?.scope === scope) return previous.records;
    const records = [];
    const needle = normalizeQueryText(state.query);
    for (const { blocks, ...target } of dcsChatParts(node, markdownText)) {
      const rawText = blocks.filter(Boolean).map(collapsePreview).join('\0');
      const rowKey = JSON.stringify([node.key, target.groupPart, target.blockIndex, target.callId]);
      let occurrence = 0;
      for (const { start } of DCS.findMatches(rawText, needle, state)) {
        records.push({ key: node.key, ...target, rowKey, rawStart: start, rawText, occurrence: occurrence++ });
      }
    }
    chatCache.set(node, { scope, records });
    return records;
  }

  function chatSeats(flow) {
    return new Map(leafFlowRows(flow).map((row) => [row.dataset.chatAnchorKey, row]));
  }

  function* matchBatches(flow, state, scope, rows, region = dcsChatRegion(flow)) {
    if (!dcsVirtualFlow(flow)) {
      for (const row of rows ?? leafFlowRows(flow)) yield cachedRowMatches(row, state, scope);
      return;
    }
    const { chat } = dcsReadHistoryWindow(ctx, currentSessionId());
    const seen = region && new Set();
    if (region) yield* chatBatches(region.root, region.chat, state, scope, seen, region.root);
    if (chat?.nodes?.get) yield* chatBatches(flow, chat, state, scope, seen);
  }

  function* chatBatches(flow, chat, state, scope, seen, region) {
    const seats = chatSeats(flow);
    for (const key of chat.order) {
      if (seen?.has(key)) continue;
      const node = chat.nodes.get(key);
      if (region && node?.visibility === 'visible') seen.add(key);
      const records = modelMatches(node, state, scope);
      if (!records.length || (!region && !seats.size)) {
        yield records;
        continue;
      }
      let lastPart = null;
      let row, mounted;
      yield records.map((record) => {
        if (lastPart !== record.rowKey) {
          lastPart = record.rowKey;
          row = dcsChatSeat(seats, node, record.groupPart);
          mounted = row ? cachedRowMatches(row, state, scope, record) : [];
        }
        if (!row) return region ? { ...record, region } : record;
        const dom = mounted[record.occurrence];
        return { ...record, region, row, domStart: dom?.rawStart, get range() { return dom?.range; } };
      });
    }
  }

  function collectMatches(state) {
    const records = [];
    for (const batch of matchBatches(activeFlow(), state, findScope(state))) {
      for (const record of batch) records.push(record);
    }
    return { records, truncated: records.length > FIND_MAX_MATCHES };
  }

  function currentRecord() {
    const state = getState();
    return state.currentIndex >= 0 ? currentRecords[state.currentIndex] || null : null;
  }

  function recordLivesInRow(record, row) {
    if (!record || !row) return false;
    const candidate = record.row;
    if (!candidate) return false;
    if (candidate === row) return true;
    if (typeof row.contains === 'function' && row.contains(candidate)) return true;
    return typeof candidate.contains === 'function' && candidate.contains(row);
  }

  function chooseIndexForRow(records, row) {
    for (let index = 0; index < records.length; index += 1) {
      if (recordLivesInRow(records[index], row)) return index;
    }
    return -1;
  }

  /**
   * Re-scan the loaded transcript, publish `matches/currentIndex`, repaint
   * highlights and optionally scroll the current match into view.
   * @param options - `{ preferRow, previousRecord, previousIndex, scroll }`.
   * @returns the live match records.
   */
  function rescan(options) {
    const opts = options || {};
    if (getState().status === 'jumping') return currentRecords;
    const state = getState();
    const queryText = normalizeQueryText(state.query);
    const historyMessage = historyViewMessage();
    if (historyMessage) {
      dropHistoryMatches();
      patchState({ message: historyMessage, messageParams: null });
      return currentRecords;
    }
    if (queryText === '') {
      currentRecords = [];
      clearHighlights();
      findBarStore.update((snapshot) => ({
        ...snapshot,
        matches: [],
        currentIndex: -1,
        message: 'find.emptyQuery',
        messageParams: null,
      }));
      return currentRecords;
    }

    let result;
    try {
      result = opts.result ?? collectMatches(state);
    } catch (error) {
      DCS.log.warn('find scan failed', error);
      result = { records: [], truncated: false };
    }
    const records = result.records;
    currentRecords = records;

    let index = -1;
    if (records.length > 0) {
      index = opts.keepUnselected ? -1 : 0;
      if (opts.preferRow) {
        const matched = opts.preferKey
          ? records.findIndex((record) => record.row === opts.preferRow && record.rowKey === opts.preferKey)
          : chooseIndexForRow(records, opts.preferRow);
        index = matched >= 0 ? matched : opts.strictPreferRow === true ? -1 : 0;
      } else if (opts.previousRecord) {
        const previous = opts.previousRecord;
        const identity =
          !previous.key && previous.range?.startContainer
            ? records.findIndex(
                (record) =>
                  record.row === previous.row &&
                  record.range?.startContainer === previous.range.startContainer &&
                  record.range.startOffset === previous.range.startOffset,
              )
            : -1;
        if (identity >= 0) index = identity;
        else {
          // Prepending history re-numbers the match array while the current
          // row/text stays untouched: re-anchor by the row's stable anchor key
          // and the match's raw offset inside that row before giving up.
          const previousRowKey =
            previous.rowKey ||
            (previous.row && previous.row.dataset ? previous.row.dataset.chatAnchorKey || '' : '');
          let remapped = -1;
          if (previousRowKey !== '' && typeof previous.rawStart === 'number') {
            remapped = records.findIndex(
              (record) => record.rowKey === previousRowKey && record.rawStart === previous.rawStart,
            );
          }
          if (remapped < 0 && previousRowKey !== '') {
            remapped = records.findIndex((record) => record.rowKey === previousRowKey);
          }
          if (remapped >= 0) index = remapped;
          else {
            const sameRow = previous.row ? records.findIndex((record) => record.row === previous.row) : -1;
            if (sameRow >= 0) index = sameRow;
            else index = Math.min(Math.max(opts.previousIndex || 0, 0), records.length - 1);
          }
        }
      } else if (typeof opts.previousIndex === 'number' && opts.previousIndex >= 0) {
        index = Math.min(opts.previousIndex, records.length - 1);
      }
    }

    let message = records.length > 0 ? '' : 'find.loadedNoResults';
    let messageParams = null;
    if (result.truncated) {
      message = 'find.extra.matchLimit';
      messageParams = { total: FIND_MAX_MATCHES };
    }

    findBarStore.update((snapshot) => ({
      ...snapshot,
      matches: records,
      currentIndex: index,
      message,
      messageParams,
    }));
    paintHighlights(records, index >= 0 ? records[index] : null);
    if (index >= 0 && opts.scroll === true) {
      revealRecord(records[index], 'auto');
    }
    return records;
  }

  const nextScanFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

  async function scanInBatches(options = {}) {
    const generation = ++scanGeneration;
    if (scanTimer !== null) clearTimeout(scanTimer);
    scanTimer = null;
    const state = getState();
    const flow = activeFlow();
    if (!flow || normalizeQueryText(state.query) === '') {
      scanPending = false;
      return rescan(options);
    }
    const scope = findScope(state);
    const region = dcsChatRegion(flow);
    const current = () => {
      if (generation !== scanGeneration || !getState().open || earlierRun !== (options.earlierRun ?? null)
        || getState().status === 'jumping' || activeFlow() !== flow || findScope(getState()) !== scope) return false;
      const latest = dcsChatRegion(flow);
      return latest?.root === region?.root && latest?.chat === region?.chat;
    };
    scanPending = true;
    try {
      const rows = dcsVirtualFlow(flow) ? null : options.rows ?? leafFlowRows(flow);
      const records = [];
      const revision = domRevision;
      let started = performance.now();
      for (const batch of matchBatches(flow, state, scope, rows, region)) {
        for (const record of batch) records.push(record);
        if (performance.now() - started >= 8) {
          await nextScanFrame();
          if (!current()) return;
          started = performance.now();
        }
      }
      if (!current()) return;
      if (rows && options.earlierRun && revision !== domRevision) {
        const latest = leafFlowRows(flow);
        if (latest.length !== rows.length || latest.some((row, index) => row !== rows[index])) return;
        if (options.match && (affectedDom.get(options.match.row) ?? 0) > revision) return;
      }
      const scanned = rescan({ ...options, result: { records, truncated: records.length > FIND_MAX_MATCHES } });
      if (!options.earlierRun && !options.rows && !uncertainPage) {
        const existing = checkedWindow;
        const observed = dcsReadHistoryWindow(ctx, currentSessionId());
        if (!existing || existing.flow !== flow || !dcsSameHistory(existing.window, observed)
          || !dcsSameBaseline(existing.window, observed) || existing.window.eventFirstSeq === observed.eventFirstSeq) {
          checkedWindow = captureCheckedWindow(flow) ?? existing;
        }
      }
      return scanned;
    } finally {
      if (generation === scanGeneration) scanPending = false;
    }
  }

  /** Schedule a debounced re-scan that keeps the current match when possible. */
  function scheduleRescan(delay) {
    if (getState().status === 'jumping') return;
    scanGeneration += 1;
    scanPending = true;
    const wait = typeof delay === 'number' ? delay : FIND_TYPE_DEBOUNCE_MS;
    if (scanTimer !== null) clearTimeout(scanTimer);
    scanTimer = setTimeout(() => {
      scanTimer = null;
      if (!getState().open || earlierRun || uncertainPage) {
        scanPending = false;
        return;
      }
      const previousIndex = getState().currentIndex;
      void scanInBatches({ previousRecord: currentRecord(), previousIndex, keepUnselected: previousIndex < 0 })
        .catch((error) => DCS.log.warn('find scan failed', error));
    }, wait);
  }

  function setCurrentIndex(index, scroll) {
    if (index < 0 || index >= currentRecords.length) return;
    findBarStore.update((snapshot) => ({
      ...snapshot,
      currentIndex: index,
      message: currentRecords.length > FIND_MAX_MATCHES ? 'find.extra.matchLimit' : '',
      messageParams: currentRecords.length > FIND_MAX_MATCHES ? { total: FIND_MAX_MATCHES } : null,
      earlierStatus: '',
      status: snapshot.status === 'jumping' ? snapshot.status : 'idle',
    }));
    paintHighlights(currentRecords, currentRecords[index]);
    if (scroll) revealRecord(currentRecords[index], 'auto');
  }

  function cancelEarlier({ reset = false } = {}) {
    cancelReveal();
    if (reset) chatCache = new WeakMap();
    if (earlierRun && !reset) uncertainPage = true;
    earlierRun = null;
    historyPager.cancel({ reset });
    if (reset) {
      uncertainPage = false;
      earlierEvidence = null;
      uncertainAttempts = 0;
    }
    if (getState().earlierStatus) patchState({ earlierStatus: '' });
  }

  function sameMatch(left, right) {
    return left && right && left.rawStart === right.rawStart
      && ((left.row && left.row === right.row && !left.key) || (left.rowKey && left.rowKey === right.rowKey));
  }

  // Only project syntax whose final DOM shape can be checked. Anything else
  // stays pending until a public renderer can establish its text coverage.
  function markdownInline(source) {
    const tokens = [];
    const pattern = /(\*\*|\*|`)([^\n]+?)\1|(?<![\p{L}\p{N}_])(__|_)([^_\n]+?)\3(?![\p{L}\p{N}_])|\[([^\]\n]+)\]\((https?:\/\/[^\s()]+)\)/gu;
    // CommonMark leaves an underscore between word characters literal.
    const unsupported = (value) => /[\\`*\[\]<>$&~]|(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/u.test(value);
    let start = 0;
    for (const match of source.matchAll(pattern)) {
      const plain = source.slice(start, match.index);
      if (unsupported(plain)) return null;
      if (plain) tokens.push(plain);
      const delimiter = match[1] ?? match[3];
      const content = match[2] ?? match[4] ?? match[5];
      const href = match[6];
      if (delimiter !== '`' && unsupported(content)) return null;
      const tag = href ? 'A' : delimiter === '`' ? 'CODE' : delimiter.length === 2 ? 'STRONG' : 'EM';
      tokens.push([tag, content, href ?? '']);
      start = match.index + match[0].length;
    }
    const rest = source.slice(start);
    if (unsupported(rest)) return null;
    if (rest) tokens.push(rest);
    return tokens;
  }

  function markdownDocument(source) {
    const blocks = [];
    let paragraph = [];
    const flush = () => {
      if (!paragraph.length) return true;
      const tokens = markdownInline(paragraph.join(' '));
      paragraph = [];
      if (!tokens) return false;
      blocks.push(['P', tokens]);
      return true;
    };
    for (const line of source.replace(/\r\n?/gu, '\n').split('\n')) {
      const heading = /^(#{1,6}) +([^#]+)$/u.exec(line);
      if (heading) {
        const tokens = markdownInline(heading[2].trim());
        if (!tokens || !flush()) return null;
        blocks.push(['H' + heading[1].length, tokens]);
      } else if (!line.trim()) {
        if (!flush()) return null;
      } else {
        if (/^(?:\s{4}|\t| {0,3}(?:[-+>*] |\d+[.)] |[#=|]|[-_*]{3}))/u.test(line)) return null;
        paragraph.push(line.trim());
      }
    }
    return flush() && blocks.length ? blocks : null;
  }

  function markdownMatchesDom(root, source) {
    const blocks = markdownDocument(source);
    const children = Array.from(root.childNodes).filter((node) => node.nodeType !== Node.TEXT_NODE || node.nodeValue.trim() !== '');
    if (!blocks || children.length !== blocks.length) return false;
    return blocks.every(([tag, tokens], index) => {
      const block = children[index];
      if (block.tagName !== tag || block.closest('[hidden]') || block.childNodes.length !== tokens.length) return false;
      return tokens.every((token, offset) => {
        const node = block.childNodes[offset];
        const normalized = (value) => String(value ?? '').replace(/\s+/gu, ' ');
        if (typeof token === 'string') return node.nodeType === Node.TEXT_NODE && normalized(node.nodeValue) === normalized(token);
        const [inline, text, href] = token;
        if (node.tagName !== inline || node.closest('[hidden]')) return false;
        const content = Array.from(node.childNodes);
        const glyph = content[0];
        if (inline === 'A' && glyph?.localName === 'svg' && glyph.getAttribute('aria-hidden') === 'true'
          && glyph.textContent === '') content.shift();
        return content.length === 1 && content[0].nodeType === Node.TEXT_NODE
          && normalized(content[0].nodeValue) === normalized(text) && (!href || node.getAttribute('href') === href);
      });
    });
  }

  function rowContentMatchesNode(row, node) {
    if (!node) return false;
    const part = row.dataset.chatGroupPart;
    if (node.kind === 'turn-tail') {
      return row.querySelector('[data-turn-tail]')?.getAttribute('data-turn-tail') === String(node.data.turn);
    }
    if (node.kind === 'turn-process') {
      const button = row.querySelector('[data-turn-process]');
      return button?.getAttribute('data-turn-process') === String(node.data.turn)
        && button.getAttribute('data-turn-process-messages') === String(node.data.messageCount)
        && button.getAttribute('data-turn-process-tool-calls') === String(node.data.toolCallCount)
        && button.getAttribute('data-turn-process-subagents') === String(node.data.subagentCount);
    }
    let text;
    if (typeof node.data?.text === 'string') text = node.data.text;
    else if (node.kind === 'assistant-step' && node.data?.status === 'settled') {
      const blocks = node.data.blocks.filter((block) => block.kind !== 'tool-call'
        && (part === 'reasoning' ? block.kind === 'reasoning' : part !== 'response' || block.kind !== 'reasoning'));
      if (!blocks.length || blocks.some((block) => block.kind !== 'text' || typeof block.text !== 'string')) return false;
      const roots = Array.from(row.querySelectorAll('[data-text-interaction-source]'))
        .filter((root) => !root.closest('[hidden]'));
      return roots.length === blocks.length && roots.every((root, index) => markdownMatchesDom(root, blocks[index].text));
    } else if ((node.kind === 'user' || node.kind === 'steering') && Array.isArray(node.data?.content)) {
      const content = node.data.content;
      if (!content.length || content.some((block) => block.type !== 'text' || typeof block.text !== 'string')) return false;
      text = content.map((block) => block.text).join(' ');
    }
    // Compare simple text with the actual visible text. Markdown or other
    // custom rendering whose text differs cannot prove a negative result.
    const expected = normalizeQueryText(text ?? '');
    const bubble = row.querySelector('[data-message-bubble]');
    return expected !== '' && normalizeQueryText(collectRowRaw(bubble ?? row)) === expected;
  }

  function captureCheckedWindow(flow) {
    const window = dcsReadHistoryWindow(ctx, currentSessionId());
    if (!window.assembled || window.firstSeq !== window.eventFirstSeq || !window.chat?.order || !window.chat.nodes?.get) return null;
    if (dcsVirtualFlow(flow)) return { flow, window: dcsCapturePage(window), rows: new Map() };
    const rows = Array.from(flow.querySelectorAll(FIND_ROW_SELECTOR));
    const mounted = new Set(rows.map((row) => row.dataset.chatNodeKey).filter(Boolean));
    if (!window.chat.order.every((key) => mounted.has(key))) return null;
    // Existing content is searched from the DOM. This baseline only proves
    // coverage of the currently assembled seats. Earlier pages additionally
    // require body evidence before the pager can advance past them.
    return { flow, window: dcsCapturePage(window), rows: captureEarlierRows(flow) };
  }

  function captureEarlierRows(flow) {
    return new Map(leafFlowRows(flow).map((row) => [row.dataset.chatAnchorKey, {
      row,
      revision: affectedDom.get(row),
      readingSeq: row.dataset.chatReadingSeq,
    }]));
  }

  function waitForEarlierDom(signal) {
    if (!observer) return nextScanFrame();
    return new Promise((resolve) => {
      const wake = () => {
        earlierDomWaiters.delete(wake);
        signal.removeEventListener('abort', wake);
        resolve();
      };
      earlierDomWaiters.add(wake);
      signal.addEventListener('abort', wake, { once: true });
      if (signal.aborted) wake();
    });
  }

  function sameUserSeat(before, after, impact) {
    if (before.kind !== 'user' || after.kind !== 'user' || before.anchorSeq !== after.anchorSeq
      || before.readingSeq !== after.readingSeq || before.visibility !== after.visibility
      || before.groupTree !== after.groupTree || before.location?.kind !== after.location?.kind
      || before.location?.turn?.turn !== after.location?.turn?.turn
      || before.location?.step?.step !== after.location?.step?.step) return false;
    if (impact.oldGroups.some((group) => group.members.some((member) => member.key === before.key))
      || impact.newGroups.some((group) => group.members.some((member) => member.key === after.key))) return false;
    const left = before.data;
    const right = after.data;
    if (!Array.isArray(left?.content) || !Array.isArray(right?.content)
      || left.content.some((block) => block.type !== 'text') || right.content.some((block) => block.type !== 'text')) return false;
    return JSON.stringify(left) === JSON.stringify(right);
  }

  async function checkEarlierPage(run, { after, impact, signal }) {
    const confirm = (result, rows) => ({
      ...result,
      onChecked: () => {
        run.evidence.rows = rows;
        checkedWindow = { flow: run.flow, window: after, rows };
      },
    });
    if (!impact) return { status: 'unconfirmed', reason: 'render-unsupported' };
    if (dcsVirtualFlow(run.flow)) {
      // The pager revalidates the copied page before committing this cursor.
      // Scan changed Nodes only, stopping at the selected occurrence even if
      // prepending filled in an earlier part of that same Node.
      const changed = new Set(impact.changed);
      const region = run.anchor?.region && dcsChatRegion(run.flow);
      if (run.anchor?.region && region?.root !== run.anchor.region) return { status: 'unconfirmed' };
      const anchorNode = region?.chat.nodes.get(run.anchor.key);
      const boundary = anchorNode?.readingSeq ?? anchorNode?.anchorSeq;
      if (region && !Number.isSafeInteger(boundary)) return { status: 'unconfirmed' };
      let nearest = null;
      let started = performance.now();
      const checked = () => confirm(nearest ? { status: 'match', match: nearest } : { status: 'checked' }, new Map());
      for (const key of after.chat.order) {
        if (signal.aborted || earlierRun !== run) return { status: 'unconfirmed' };
        const selected = key === run.anchor?.key;
        if (!changed.has(key) && !selected) continue;
        const node = impact.next.get(key);
        // A detached region's first hit can precede several loaded live pages.
        // Only a strictly older sequence can precede that selection.
        if (region && !((node?.readingSeq ?? node?.anchorSeq) < boundary)) continue;
        const records = modelMatches(node, run.state, run.scope);
        for (const record of records) {
          if (selected && record.rowKey === run.anchor.rowKey) {
            const at = record.rawText.indexOf(run.anchor.rawText);
            if (at < 0 || record.rawText.indexOf(run.anchor.rawText, at + 1) >= 0) return { status: 'unconfirmed' };
            if (record.rawStart === at + run.anchor.rawStart) return checked();
          }
          if (changed.has(key)) nearest = record;
        }
        if (selected) return { status: 'unconfirmed' };
        if (performance.now() - started >= 8) {
          await nextScanFrame();
          if (activeFlow() !== run.flow) return { status: 'unconfirmed' };
          started = performance.now();
        }
      }
      return run.anchor && !region ? { status: 'unconfirmed' } : checked();
    }
    if (impact.changed.length === 0 && impact.stable) {
      // Let the observer deliver mutations queued in the publication tick.
      await nextScanFrame();
      if (signal.aborted || earlierRun !== run || activeFlow() !== run.flow) return { status: 'unconfirmed' };
      // Identical public order, Nodes, and groups mean the page cannot have
      // published new searchable rows. Compare the existing seats as well.
      const mounted = captureEarlierRows(run.flow);
      const before = run.evidence.rows;
      const stable = before.size === mounted.size && [...before].every(([key, seat]) => {
        const current = mounted.get(key);
        return current?.row === seat.row && current.revision === seat.revision;
      });
      return stable ? confirm({ status: 'empty' }, mounted) : { status: 'unconfirmed' };
    }
    if (impact.changed.some((key) => !impact.next.has(key))
      || (impact.regrouped && impact.oldGroups.some((group) => !impact.newGroups.includes(group)))) {
      return { status: 'unconfirmed', reason: 'render-unsupported' };
    }
    const changed = new Set(impact.changed);
    const expected = new Set();
    const referenceKey = (entry) => entry.groupPart && entry.groupPart !== 'response'
      ? JSON.stringify([entry.key, entry.groupPart]) : entry.key;
    if (impact.entries.length > 0) {
      const grouped = new Map(impact.newGroups.map((group) => [group.key, group]));
      for (const entry of impact.entries) {
        if (entry.kind === 'node' && changed.has(entry.key)) expected.add(referenceKey(entry));
        if (entry.kind === 'group') {
          for (const member of grouped.get(entry.key)?.members ?? []) {
            if (changed.has(member.key)) expected.add(referenceKey(member));
          }
        }
      }
    } else {
      for (const key of impact.order) if (changed.has(key)) expected.add(key);
    }
    if (expected.size === 0) return { status: 'unconfirmed', reason: 'render-unsupported' };
    while (!signal.aborted && earlierRun === run && activeFlow() === run.flow) {
      const rows = leafFlowRows(run.flow);
      const mounted = rows.filter((row) => {
        const key = row.dataset.chatAnchorKey;
        if (!expected.has(key) || !row.isConnected || row.childNodes.length === 0
          || !(DCS.dom.isRendered(row) || row.closest('[hidden="until-found"]'))) return false;
        const nodeKey = row.dataset.chatNodeKey;
        const node = impact.next.get(nodeKey);
        if (!node) return false;
        const seq = node.readingSeq === null ? undefined : String(node.readingSeq ?? node.anchorSeq);
        if (row.dataset.chatReadingSeq !== seq) return false;
        if (!impact.old.has(nodeKey)) return !run.evidence.rows.has(key);
        const previous = run.evidence.rows.get(key);
        if (!previous) return false;
        // A new seat, or a changed public reading sequence on this same seat,
        // proves that React reached this Node. Text-only replacement requires
        // its own observable content evidence below.
        if (previous.row !== row || previous.readingSeq !== seq) return true;
        const oldNode = impact.old.get(nodeKey);
        if (affectedDom.get(row) === previous.revision && sameUserSeat(oldNode, node, impact)) {
          return DCS.dom.isRendered(row) && rowContentMatchesNode(row, node);
        }
        return (affectedDom.get(row) ?? 0) > (previous.revision ?? 0)
          && rowContentMatchesNode(row, node) && !rowContentMatchesNode(row, oldNode);
      });
      if (mounted.length === expected.size && new Set(mounted.map((row) => row.dataset.chatAnchorKey)).size === expected.size) {
        const inspected = new Map(mounted.map((row) => [row, { revision: affectedDom.get(row), visible: DCS.dom.isRendered(row) }]));
        const found = [];
        let sliceStart = performance.now();
        let complete = true;
        for (const row of mounted) {
          if (signal.aborted || earlierRun !== run) return { status: 'unconfirmed' };
          rowCache.delete(row);
          const records = cachedRowMatches(row, run.state, run.scope);
          if (DCS.dom.isRendered(row) && !rowContentMatchesNode(row, impact.next.get(row.dataset.chatNodeKey))) {
            complete = false;
            break;
          }
          for (const record of records) found.push(record);
          if (performance.now() - sliceStart >= 8) {
            await nextScanFrame();
            sliceStart = performance.now();
          }
        }
        if (!complete) {
          await waitForEarlierDom(signal);
          continue;
        }
        const latest = leafFlowRows(run.flow).filter((row) => expected.has(row.dataset.chatAnchorKey));
        if (signal.aborted || earlierRun !== run || activeFlow() !== run.flow
          || latest.length !== mounted.length || latest.some((row, index) => row !== mounted[index]
            || inspected.get(row).revision !== affectedDom.get(row) || inspected.get(row).visible !== DCS.dom.isRendered(row))) {
          return { status: 'unconfirmed' };
        }
        const anchor = run.anchor;
        const anchorIndex = anchor ? rows.findIndex((row) => row === anchor.row || row.dataset.chatAnchorKey === anchor.rowKey) : rows.length;
        if (anchorIndex < 0) return { status: 'unconfirmed' };
        const olderRows = new Set(rows.slice(0, anchorIndex));
        const selectedRow = rows[anchorIndex];
        let selectedOffset = anchor?.rawStart;
        if (anchor && expected.has(selectedRow?.dataset.chatAnchorKey)) {
          const raw = collectRowSegments(selectedRow)?.raw;
          const oldText = anchor.rawText;
          const start = raw && oldText ? raw.indexOf(oldText) : -1;
          if (start < 0 || raw.indexOf(oldText, start + 1) >= 0) {
            return { status: 'unconfirmed', reason: 'render-unsupported' };
          }
          selectedOffset += start;
          if (!found.some((record) => record.row === selectedRow && record.rawStart === selectedOffset)) {
            return { status: 'unconfirmed', reason: 'render-unsupported' };
          }
        }
        const earlier = found.filter((record) => olderRows.has(record.row)
          || (anchor && record.row === selectedRow && record.rawStart < selectedOffset));
        const result = earlier.length > 0 ? { status: 'match', match: earlier.at(-1) } : { status: 'checked' };
        return confirm(result, captureEarlierRows(run.flow));
      }
      await waitForEarlierDom(signal);
    }
    return { status: 'unconfirmed' };
  }

  async function runEarlier(flow, state) {
    if (earlierRun) return;
    const observed = dcsReadHistoryWindow(ctx, currentSessionId());
    if (observed.inheritedFolded) {
      patchState({ earlierStatus: 'find.inheritedFolded' });
      return;
    }
    const baseline = checkedWindow?.flow === flow && dcsSameHistory(checkedWindow.window, observed) ? checkedWindow : null;
    if (!baseline) {
      patchState({ earlierStatus: 'find.earlierReopen' });
      return;
    }
    const scope = findScope(state);
    if (!earlierEvidence || earlierEvidence.flow !== flow || earlierEvidence.scope !== scope || !uncertainPage) {
      earlierEvidence = { flow, scope, rows: baseline.rows };
    }
    const run = { flow, state, scope, anchor: currentRecord(), evidence: earlierEvidence };
    earlierRun = run;
    scanGeneration += 1;
    if (scanTimer !== null) clearTimeout(scanTimer);
    scanTimer = null;
    patchState({ earlierStatus: 'find.earlierSearching' });
    let result;
    try {
      result = await historyPager.searchEarlier({
        sessionId: currentSessionId(), scope: run.scope, beyondWindow: true, baseline: baseline.window,
        checkPage: (page) => checkEarlierPage(run, page),
      });
    } catch (error) {
      DCS.log.warn('earlier search failed', error);
      result = { status: 'error' };
    }
    if (earlierRun !== run) return;
    const isCurrent = () => earlierRun === run && findScope(getState()) === run.scope;
    try {
      if (activeFlow() !== run.flow || !isCurrent()) {
        patchState({ earlierStatus: '' });
        return;
      }
      if (result.status === 'continue') {
        uncertainPage = result.reason !== 'budget';
        if (!uncertainPage) await scanInBatches({ previousRecord: run.anchor, previousIndex: state.currentIndex, earlierRun: run });
        if (!isCurrent()) return;
        uncertainAttempts = uncertainPage ? uncertainAttempts + 1 : 0;
        const reopen = result.reason === 'render-unsupported' || result.reason === 'reconciled' || uncertainAttempts > 1;
        patchState({ earlierStatus: reopen ? 'find.earlierReopen' : 'find.earlierContinue' });
        return;
      }
      if (result.status === 'match' || result.status === 'exhausted') {
        uncertainPage = false;
        uncertainAttempts = 0;
        const scanned = await scanInBatches({ previousRecord: run.anchor, previousIndex: state.currentIndex, earlierRun: run, match: result.match });
        if (!isCurrent()) return;
        if (!scanned) {
          patchState({ earlierStatus: 'find.earlierContinue' });
          return;
        }
        if (result.status === 'match') {
          const index = currentRecords.findIndex((record) => sameMatch(record, result.match));
          if (index >= 0) setCurrentIndex(index, true);
          else patchState({ earlierStatus: 'find.earlierContinue' });
        } else {
          if (currentRecords.length > 1) setCurrentIndex(currentRecords.length - 1, true);
          patchState({ earlierStatus: 'find.earlierStart' });
        }
        return;
      }
      const status = result.status === 'inherited-folded' ? 'find.inheritedFolded'
        : ['error', 'no-progress'].includes(result.status) ? 'find.earlierError' : 'find.earlierLimited';
      patchState({ earlierStatus: status });
    } finally {
      if (earlierRun === run) earlierRun = null;
    }
  }

  async function navigate(delta) {
    cancelReveal();
    if (delta > 0) cancelEarlier();
    if (getState().status === 'jumping' || normalizeQueryText(getState().query) === '') return;
    const flow = activeFlow();
    if (!flow) {
      rescan();
      return;
    }
    if (earlierRun) return;
    if (uncertainPage && delta > 0) {
      const rows = [...(checkedWindow?.rows.values() ?? [])].map(({ row }) => row).filter((row) => row.isConnected && flow.contains(row));
      const previousIndex = getState().currentIndex;
      await scanInBatches({ rows, previousRecord: currentRecord(), previousIndex, keepUnselected: previousIndex < 0 });
    }
    if (!uncertainPage && (scanPending || scanTimer !== null || currentRecords.some((record) => record.row && !record.row.isConnected))) {
      const previousIndex = getState().currentIndex;
      if (scanTimer !== null) clearTimeout(scanTimer);
      scanTimer = null;
      const scanned = await scanInBatches({ previousRecord: currentRecord(), previousIndex, keepUnselected: previousIndex < 0 });
      if (!scanned) return;
    }
    const state = getState();
    const total = currentRecords.length;
    const index = state.currentIndex;
    if (delta < 0 && uncertainPage) {
      void runEarlier(flow, state).catch((error) => DCS.log.warn('earlier search failed', error));
    } else if (delta < 0 && index > 0) {
      setCurrentIndex(index - 1, true);
    } else if (delta < 0 && index < 0 && total > 0) {
      setCurrentIndex(total - 1, true);
    } else if (delta < 0) {
      void runEarlier(flow, state).catch((error) => DCS.log.warn('earlier search failed', error));
    } else if (total > 0) {
      setCurrentIndex((index + 1) % total, true);
    }
  }

  /* ------------------------------ observation ----------------------------- */

  function teardownObserver() {
    stopChatObservation?.();
    stopChatObservation = null;
    if (observer !== null) {
      try {
        observer.disconnect();
      } catch (error) {
        DCS.log.debug('find observer disconnect failed', error);
      }
      observer = null;
    }
    observedFlow = null;
    observedRegion = null;
    for (const wake of earlierDomWaiters) wake();
  }

  function ensureObserver() {
    const flow = activeFlow();
    const region = dcsChatRegion(flow);
    if (flow === observedFlow && region?.root === observedRegion?.root && region?.chat === observedRegion?.chat && observer !== null) return;
    teardownObserver();
    observedFlow = flow;
    observedRegion = region;
    if (dcsVirtualFlow(flow)) {
      const { conversationSource } = dcsReadHistoryWindow(ctx, currentSessionId());
      let folded = conversationSource?.getSnapshot()?.inheritedHistoryFolded === true;
      stopChatObservation = conversationSource?.subscribe?.(() => {
        const nextFolded = conversationSource.getSnapshot().inheritedHistoryFolded === true;
        if (nextFolded !== folded) {
          folded = nextFolded;
          cancelEarlier({ reset: true });
          dropHistoryMatches();
          if (getState().status !== 'jumping') scheduleRescan(0);
          return;
        }
        if (activeFlow() !== flow) {
          dropHistoryMatches();
          return;
        }
        const state = getState();
        if (state.open && state.status !== 'jumping' && !earlierRun && !uncertainPage && scanTimer === null && normalizeQueryText(state.query)) {
          scheduleRescan(FIND_MUTATION_DEBOUNCE_MS);
        }
      });
    }
    if (!flow || typeof MutationObserver !== 'function') return;
    observer = new MutationObserver((mutations) => {
      domRevision += 1;
      for (const mutation of mutations) {
        const target = mutation.target.nodeType === Node.TEXT_NODE ? mutation.target.parentElement : mutation.target;
        for (let row = target?.closest?.(FIND_ROW_SELECTOR); row; row = row.parentElement?.closest(FIND_ROW_SELECTOR)) {
          rowCache.delete(row);
          affectedDom.set(row, domRevision);
        }
        if (mutation.type === 'attributes') {
          for (const row of target?.querySelectorAll?.(FIND_ROW_SELECTOR) ?? []) {
            rowCache.delete(row);
            affectedDom.set(row, domRevision);
          }
        }
      }
      for (const wake of earlierDomWaiters) wake();
      if (!getState().open || getState().status === 'jumping' || earlierRun || uncertainPage) return;
      scheduleRescan(FIND_MUTATION_DEBOUNCE_MS);
    });
    try {
      const settings = {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-chat-anchor-key', 'data-chat-node-key', 'data-chat-reading-seq',
          'data-chat-history-session', 'data-chat-history-epoch', 'data-chat-history-binding'],
      };
      observer.observe(flow, settings);
      if (region) observer.observe(region.root, settings);
      if (dcsVirtualFlow(flow) && flow.parentElement) {
        observer.observe(flow.parentElement, { attributes: true, attributeFilter: ['hidden'] });
      }
    } catch (error) {
      DCS.log.warn('find observer attach failed', error);
      teardownObserver();
    }
  }

  function historyIsHidden(history) {
    return history.snapshot !== undefined && history.availability === 'unavailable';
  }

  function historyViewMessage() {
    const history = dcsReadSessionHistory(ctx, currentSessionId());
    if (historyIsHidden(history)) return 'find.historyUnavailable';
    if (!activeFlow() && historyDom.get(history.binding)?.blocked.size) return 'find.historyViewPending';
    return '';
  }

  function dropHistoryMatches() {
    cancelReveal();
    chatCache = new WeakMap();
    currentRecords = [];
    rowCache = new WeakMap();
    affectedDom = new WeakMap();
    checkedWindow = null;
    clearHighlights();
    clearFlash();
    findBarStore.update((state) => ({ ...state, matches: [], currentIndex: -1 }));
  }

  function observeHistory() {
    const sessionId = currentSessionId();
    const next = dcsReadSessionHistory(ctx, sessionId);
    const previous = observedHistory;
    const sessionChanged = sessionId !== observedSessionId || previous?.binding !== next.binding;
    const epochChanged = previous !== null && next.epoch !== previous.epoch;
    const hidden = historyIsHidden(next);
    const wasHidden = previous !== null && historyIsHidden(previous);
    if (sessionChanged) {
      stopHistoryObservation?.();
      stopHistoryObservation = next.session?.subscribe?.(observeHistory) ?? null;
    }
    observedSessionId = sessionId;
    observedHistory = next;
    if (sessionChanged || epochChanged || (hidden && !wasHidden)) {
      activeFlow();
      cancelEarlier({ reset: true });
      dropHistoryMatches();
      if (activeJump && activeJump.sessionId === sessionId && activeJump.history
        && (!dcsSameHistory(activeJump.history, next) || hidden)) {
        cancelActiveJump({ silent: true });
      }
    }
    if (activeJump?.history && activeJump.sessionId !== sessionId) {
      cancelActiveJump({ silent: true });
    }
    if (getState().status !== 'jumping') {
      const message = historyViewMessage();
      if (message && getState().message !== message) patchState({ message, messageParams: null });
    }
    if (!hidden && (sessionChanged || epochChanged || wasHidden)) scheduleRescan(0);
  }

  function startObservation() {
    if (pollTimer === null) pollTimer = setInterval(onPoll, FIND_POLL_MS);
    if (stopSessionObservation === null) stopSessionObservation = ctx.sessions.list.subscribe(observeHistory);
    observeHistory();
    ensureObserver();
  }

  function stopObservation() {
    scanGeneration += 1;
    scanPending = false;
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (scanTimer !== null) {
      clearTimeout(scanTimer);
      scanTimer = null;
    }
    stopSessionObservation?.();
    stopHistoryObservation?.();
    stopSessionObservation = stopHistoryObservation = null;
    teardownObserver();
    observedSessionId = observedHistory = null;
  }

  function onPoll() {
    if (!getState().open) return;
    observeHistory();
    const flow = activeFlow();
    const region = dcsChatRegion(flow);
    if (flow !== observedFlow || region?.root !== observedRegion?.root || region?.chat !== observedRegion?.chat) {
      if (uncertainPage && flow && earlierEvidence?.flow !== flow) cancelEarlier({ reset: true });
      ensureObserver();
      if (scanTimer === null) scheduleRescan(0);
    }
  }

  /* -------------------------------- jumping -------------------------------- */

  function createJumpToken() {
    const token = {
      id: ++jumpSerial,
      cancelled: false,
      controller: typeof AbortController === 'function' ? new AbortController() : null,
      timers: new Set(),
      sessionId: null,
      targetSeq: null,
      loadResult: null,
      history: null,
      historyLoadStarted: false,
      /** `null` until the first covered tick decides between Chat's navigation and the legacy path. */
      seek: null,
      /** Deadline of the bounded wait for an authorized store that can name the hit. */
      seekWaitUntil: 0,
      landedNotified: false,
      cancelHooks: new Set(),
      clear() {
        for (const timer of this.timers) {
          clearTimeout(timer);
          clearInterval(timer);
        }
        this.timers.clear();
      },
      onCancel(callback) {
        this.cancelHooks.add(callback);
        return () => {
          this.cancelHooks.delete(callback);
        };
      },
      notifyCancel() {
        const hooks = [...this.cancelHooks];
        this.cancelHooks.clear();
        for (const hook of hooks) {
          try {
            hook();
          } catch (error) {
            DCS.log.debug('jump cancel hook failed', error);
          }
        }
      },
      later(callback, delay) {
        const timer = setTimeout(() => {
          this.timers.delete(timer);
          callback();
        }, delay);
        this.timers.add(timer);
        return timer;
      },
    };
    return token;
  }

  function tokenActive(token) {
    return token !== null && activeJump === token && token.cancelled !== true;
  }

  function abortJumpController(token) {
    if (!token || !token.controller) return;
    try {
      token.controller.abort();
    } catch (error) {
      DCS.log.debug('jump abort failed', error);
    }
  }

  /** Start one jump, superseding any jump still in flight. */
  function beginJumpToken() {
    cancelActiveJump({ silent: true, keepUi: true });
    const token = createJumpToken();
    activeJump = token;
    return token;
  }

  /**
   * Stop the active jump. `keepUi` leaves the store untouched (the caller is
   * about to overwrite it); `silent` suppresses the "cancelled" toast.
   */
  function cancelActiveJump(options) {
    const opts = options || {};
    const token = activeJump;
    if (token !== null) {
      token.cancelled = true;
      abortJumpController(token);
      token.clear();
      activeJump = null;
      // Resolve any promise parked on this token (the patrol loop would
      // otherwise wait for a timer that was just cleared).
      token.notifyCancel();
    }
    if (opts.keepUi === true) return token !== null;
    clearFlash();
    const state = getState();
    if (state.status === 'jumping') {
      findBarStore.update((snapshot) => ({
        ...snapshot,
        status: 'idle',
        jumpProgress: null,
        message: '',
        messageParams: null,
      }));
    }
    if (opts.silent !== true) {
      showToast({ text: t('find.cancelled'), tone: 'info' });
      if (getState().open) scheduleRescan(0);
    }
    return token !== null;
  }

  function setJumpProgress(progress) {
    findBarStore.update((snapshot) =>
      snapshot.status === 'jumping' ? { ...snapshot, jumpProgress: progress } : snapshot,
    );
  }

  function loadedFirstSeq(sessionId) {
    return dcsReadHistoryWindow(ctx, sessionId).firstSeq;
  }

  function jumpCoverage(token, window = dcsReadHistoryWindow(ctx, token.sessionId)) {
    if (token.history && !dcsSameHistory(token.history, window)) return 'invalidated';
    if (token.history && window.availability === 'unavailable') return 'unavailable';
    if (window.binding && window.availability !== 'unavailable') token.history = window;
    const region = token.hit && token.sessionId === currentSessionId() && dcsChatRegion(activeFlow());
    if (region) {
      if (token.region && token.region.root !== region.root) return 'invalidated';
      const node = token.region && region.chat.nodes.get(token.region.node.key) === token.region.node
        ? token.region.node : dcsChatJumpNode(region.chat, token.hit, token.targetSeq);
      if (node) {
        token.region = { root: region.root, node };
        return 'covered';
      }
    }
    if (token.region) return 'invalidated';
    return dcsJumpCoverage(window, token.targetSeq);
  }

  /** Wait for host-owned pages before requesting the exact indexed position. */
  function startHistoryLoad(token) {
    if (token.historyLoadStarted) return;
    token.historyLoadStarted = true;
    void dcsLoadJumpHistory(ctx, token.sessionId, token.targetSeq, {
      signal: token.controller.signal,
      timeoutMs: FIND_LAND_TIMEOUT_MS,
      onProgress(window) {
        if (tokenActive(token) && getState().jumpProgress?.seq !== window.firstSeq) {
          setJumpProgress({ phase: 'loading', seq: window.firstSeq, targetSeq: token.targetSeq });
        }
      },
    }).then(
      (result) => { if (tokenActive(token)) token.loadResult = result; },
      (error) => { if (tokenActive(token)) token.loadResult = { status: 'error', error }; },
    );
  }

  /** Wait until the chat flow and at least its first rows are mounted. */
  async function waitForFlow(token, timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      if (!tokenActive(token)) return false;
      const flow = activeFlow();
      if (flow && flow.isConnected) {
        if (dcsVirtualFlow(flow)) return true;
        // The flow root itself may be a zero-sized seat; the rendered rows it
        // owns are the real readiness signal.
        const rows = Array.from(flow.querySelectorAll(FIND_ROW_SELECTOR));
        if (rows.some((row) => DCS.dom.isRendered(row))) return true;
        if (flow.getClientRects().length > 0 && rows.length > 0) return true;
      }
      if (Date.now() >= deadline) return false;
      await sleep(80);
    }
  }

  function trackTargetRow(hit, needleSet, token, window) {
    const live = activeFlow();
    if (!live) return null;
    const flow = token.region?.root ?? live;
    if (dcsVirtualFlow(flow)) {
      const chat = window.chat;
      const node = token.region?.node ?? (token.virtual && chat?.nodes?.get(token.virtual.key) === token.virtual.node
        ? token.virtual.node : dcsChatJumpNode(chat, hit, token.targetSeq));
      if (!node) return null;
      const groupPart = hit.kind === 'thinking' ? 'reasoning' : hit.kind === 'assistant' ? 'response' : undefined;
      if (token.virtual?.node !== node || token.virtual.flow !== flow) {
        const state = getState();
        const candidates = modelMatches(node, state, findScope(state)).filter((record) => record.groupPart === groupPart);
        const exact = candidates.find((record) => record.callSeq !== undefined && record.callSeq === hit.seq);
        const contextual = exact ?? candidates.find((record) => needleSet.context.some((needle) => normalizeForMatch(record.rawText).includes(needle)));
        const part = contextual ?? candidates[0];
        token.virtual = { flow, key: node.key, node, groupPart, part, clicked: new Set(), requested: false };
      }
      const target = token.virtual;
      const row = dcsChatSeat(chatSeats(flow), node, groupPart);
      if (!row) {
        if (!target.requested) {
          target.requested = true;
          requestSeat(flow, target, token.controller);
        }
        return null;
      }
      if (!row.childNodes.length || (target.part && dcsOpenChatDetail(row, target.part, target.clicked))) return null;
      const state = getState();
      const matched = !!target.part && cachedRowMatches(row, state, findScope(state), target.part).length > 0;
      if (!matched && hit.kind !== 'tool') return null;
      return { row, matched, virtual: true, expandFailed: !matched, suppressCurrentMatch: !matched };
    }
    if (token.virtual) return null;
    if (token.targetSeq === null) return resolveTargetRow(hit, needleSet);
    const rows = Array.from(flow.querySelectorAll(FIND_ROW_SELECTOR));
    const turn = numberOrNull(hit.turn);
    const chat = window.chat;
    const rowHasTarget = (row) => {
      const seq = row.dataset.chatReadingSeq;
      const node = chat?.nodes?.get?.(row.dataset.chatNodeKey);
      if (seq !== undefined && Number(seq) === token.targetSeq) return !chat?.nodes?.get || node !== undefined;
      // A live Node update alone does not establish that the old DOM row
      // adopted its new anchor. Require the public reading sequence to agree.
      const readingSeq = node?.readingSeq ?? node?.anchorSeq;
      return node?.anchorSeq === token.targetSeq && seq !== undefined && readingSeq === Number(seq);
    };
    const targetRows = rows.filter((row) => row.isConnected && rowHasTarget(row)
      && (rowKindScore(row, hit.kind) > 0 || hit.surface === 'log-only'));
    const fragments = hit.kind === 'thinking'
      ? targetRows.filter((row) => row.dataset.chatGroupPart === 'reasoning') : [];
    const candidates = fragments.length > 0 ? fragments : targetRows.filter((row) => row.dataset.chatGroupPart !== 'reasoning');
    const folded = candidates.find((row) => row.closest('[hidden="until-found"]') && row.childNodes.length > 0);
    if (folded) return { row: folded, matched: false, folded: true, rowHasTarget };
    const exact = pickBestRow(candidates.filter((row) => DCS.dom.isRendered(row)), hit.kind);
    if (exact) {
      const needles = orderedNeedles(needleSet).concat(normalizeForMatch(normalizeQueryText(getState().query)));
      const matched = needles.some((needle) => rowTextIncludes(exact, needle, hit.caseSensitive === true));
      // A mounted shell can precede its text. Folded content already represented
      // by a populated exact row can proceed to the disclosure handler.
      if (matched || (FIND_COLLAPSED_KINDS.has(hit.kind) && exact.childNodes.length > 0)) return { row: exact, matched };
      return null;
    }
    const nodeKeys = turn === null ? undefined : chat?.locations?.getTurn?.(turn);
    if (!nodeKeys?.length || !chat.nodes?.get) return null;
    const nodes = nodeKeys.map((key) => chat.nodes.get(key));
    if (nodes.some((node) => !node || node.anchorSeq === token.targetSeq || node.readingSeq === token.targetSeq)) return null;
    // The assembled Turn has no node mapped to this sequence. Require its
    // published Node seats to be present before offering a same-Turn preview.
    const mounted = new Map(rows.filter((row) => row.isConnected && row.childNodes.length > 0)
      .map((row) => [row.dataset.chatNodeKey, row.dataset.chatReadingSeq]));
    if (!nodes.every((node) => mounted.has(node.key)
      && mounted.get(node.key) === (node.readingSeq === null ? undefined : String(node.readingSeq ?? node.anchorSeq)))) return null;
    const preview = pickFallbackRow(renderedRowsForTurn(flow, turn), hit.kind);
    return preview ? { row: preview, matched: false } : null;
  }

  /**
   * Decide once whether this jump is placed by Chat's own navigation service.
   * The decision is taken once and never revisited: a request that Chat refuses
   * ends the jump instead of starting the legacy one. Paging before that tick
   * only loads history; it never reveals or scrolls.
   * @returns `{ mode: 'legacy' | 'wait' }` or `{ mode: 'new', view, plan }`.
   */
  function planChatSeek(hit, token, history) {
    const service = dcsChatNavigationService(ctx);
    if (service === null) return { mode: 'legacy' };
    if (currentSessionId() !== token.sessionId) return { mode: 'legacy' };
    const flow = activeFlow();
    if (!flow) return { mode: 'legacy' };
    const region = dcsChatRegion(flow);
    const view = dcsChatNavigationView(service, token.sessionId, [flow, region?.root]);
    if (view === null) return { mode: 'legacy' };
    const plan = dcsChatSeekPlanIn(hit, token.sessionId, [region?.chat, history.chat]);
    if (plan.mode === 'new') return { mode: 'new', view, plan };
    return { mode: plan.mode };
  }

  /**
   * The exact row one confirmed placement still owns. The session, the very
   * view object that answered, the mounted row, the authorized Node and the
   * coordinates the request named must all still agree; any drift ends the jump
   * instead of landing on a row that no longer names the hit.
   * @returns the live Node instance, or null when the placement is no longer authorized.
   */
  function seekedPlacement(hit, plan, sessionId, view, row) {
    if (currentSessionId() !== sessionId) return null;
    const service = dcsChatNavigationService(ctx);
    if (service === null || !dcsChatNavigationStillMounted(service, view)) return null;
    const root = view.root;
    if (!row.isConnected || typeof root?.contains !== 'function' || !root.contains(row)) return null;
    if (row.dataset.chatNodeKey !== plan.node.key) return null;
    const coordinate = dcsChatSeekSeq(dcsChatSeekSequence(plan.node));
    if (coordinate === null || row.dataset.chatReadingSeq !== String(coordinate)) return null;
    const region = dcsChatRegion(activeFlow());
    const node = region?.chat?.nodes?.get?.(plan.node.key)
      ?? dcsReadHistoryWindow(ctx, sessionId).chat?.nodes?.get?.(plan.node.key);
    // A Node withdrawn from the authorized store is gone, never the cached plan copy.
    if (!node || node.visibility !== 'visible' || dcsChatSeekSeq(dcsChatSeekSequence(node)) !== coordinate) return null;
    // A Tool hit must still be named by the very sub-call the plan resolved.
    if (hit.kind === 'tool' && dcsChatSeekToolCallId(node, hit.seq) !== plan.callId) return null;
    return node;
  }

  /**
   * The row part of one placed Node that carries the indexed occurrence. A Tool
   * hit only ever resolves to the sub-call the plan named: a same-text sibling is
   * never substituted for it.
   */
  function seekedPart(hit, needleSet, node, groupPart, callId) {
    const state = getState();
    const candidates = modelMatches(node, state, findScope(state))
      .filter((record) => record.groupPart === groupPart);
    if (hit.kind === 'tool') {
      return candidates.find((record) => record.callSeq === hit.seq && record.callId === callId) ?? null;
    }
    const contextual = candidates.find((record) => needleSet.context
      .some((needle) => normalizeForMatch(record.rawText).includes(needle)));
    return contextual ?? candidates[0] ?? null;
  }

  /**
   * Land the row Chat already confirmed: open only its own detail, then report
   * whether the indexed text is rendered. A confirmed row is the landing, so a
   * detail that never renders its text is reported, never re-requested through
   * the legacy path. It never substitutes another row.
   * @returns the patrol result for `applyJumpResult`, or a refusal.
   */
  async function settleSeekedRow(hit, token, needleSet, seek, row) {
    const { plan, view } = seek;
    const clicked = new Set();
    const deadline = Date.now() + FIND_EXPAND_BUDGET_MS;
    for (;;) {
      if (!tokenActive(token)) return { ok: false, reason: token.cancelled ? 'cancelled' : 'superseded' };
      const node = seekedPlacement(hit, plan, token.sessionId, view, row);
      // The placement stopped being authorized while the jump waited: the reader
      // has moved on, so the jump ends quietly without the legacy path or a notice.
      if (node === null) return { ok: false, reason: 'seek-invalidated' };
      const expired = Date.now() >= deadline;
      if (!row.childNodes.length) {
        if (expired) return { ok: false, reason: 'not-found' };
        await sleep(FIND_EXPAND_SETTLE_MS);
        continue;
      }
      const part = seekedPart(hit, needleSet, node, plan.groupPart, plan.callId);
      if (!expired && part && dcsOpenChatDetail(row, part, clicked)) {
        await sleep(FIND_EXPAND_SETTLE_MS);
        continue;
      }
      const matched = part !== null
        && cachedRowMatches(row, getState(), findScope(getState()), part).length > 0;
      if (matched || part === null || hit.kind === 'tool' || expired) {
        token.virtual = { flow: activeFlow(), key: plan.node.key, node, groupPart: plan.groupPart,
          part, clicked, requested: true, seeked: true };
        return { ok: true, row, matched, virtual: true, seeked: true, view, plan,
          expandFailed: !matched, suppressCurrentMatch: !matched };
      }
      await sleep(FIND_EXPAND_SETTLE_MS);
    }
  }

  /**
   * Patrol-and-stick landing: the host snaps its scroll position back to the
   * tail after opening/paging, and React replaces row nodes on re-render, so a
   * single scroll does not survive. Re-find + re-land every tick until the row
   * stays inside its scrollport for FIND_STICK_MS.
   */
  function patrolTarget(hit, token, needleSet) {
    return new Promise((resolve) => {
      const deadline = Date.now() + FIND_LAND_TIMEOUT_MS;
      const userEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
      let tracked = null;
      let lastLandAt = 0;
      let landedAt = 0;
      let yieldReason = '';
      let finished = false;

      const finish = (result) => {
        if (finished) return;
        finished = true;
        for (const type of userEvents) window.removeEventListener(type, onUserIntent, true);
        token.cancelHooks.delete(cancelHook);
        token.clear();
        resolve(result);
      };

      const onUserIntent = (event) => {
        if (finished || yieldReason !== '') return;
        const target = event ? event.target : null;
        const insideBar =
          barElement !== null && target instanceof Node && typeof barElement.contains === 'function'
            ? barElement.contains(target)
            : false;
        if (event && event.type === 'keydown') {
          const key = event.key || '';
          if (key === 'Shift' || key === 'Control' || key === 'Meta' || key === 'Alt' || key === 'CapsLock') return;
          if (insideBar) {
            yieldReason = 'typing';
            return;
          }
          yieldReason = 'user';
          return;
        }
        if (insideBar) return;
        yieldReason = 'user';
      };

      for (const type of userEvents) {
        window.addEventListener(type, onUserIntent, { capture: true, passive: true });
      }

      // Cancelling a jump clears the scheduled tick timer, which would leave
      // this promise pending forever; resolve it from the cancel hook instead.
      const cancelHook = () => finish({ ok: false, reason: 'cancelled' });
      token.onCancel(cancelHook);

      const tick = () => {
        if (finished) return;
        if (!tokenActive(token)) {
          finish({ ok: false, reason: token.cancelled ? 'cancelled' : 'superseded' });
          return;
        }
        if (yieldReason !== '') {
          finish({ ok: false, reason: yieldReason });
          return;
        }
        if (Date.now() > deadline) {
          finish({ ok: false, reason: 'timeout' });
          return;
        }
        const history = dcsReadHistoryWindow(ctx, token.sessionId);
        const coverage = jumpCoverage(token, history);
        if (coverage === 'unavailable' || coverage === 'invalidated' || coverage === 'inherited-folded') {
          finish({ ok: false, reason: coverage });
          return;
        }
        if (coverage === 'covered') {
          if (token.seek === null) {
            const planned = planChatSeek(hit, token, history);
            if (planned.mode === 'wait') {
              // The authorized store cannot name the hit yet. Nothing is revealed
              // or scrolled while it settles, so no legacy jump precedes the request.
              if (token.seekWaitUntil === 0) token.seekWaitUntil = Date.now() + FIND_SEEK_PLAN_BUDGET_MS;
              if (Date.now() < token.seekWaitUntil) {
                token.later(tick, FIND_TICK_MS);
                return;
              }
              token.seek = { mode: 'legacy' };
            } else {
              token.seek = planned;
            }
          }
          if (token.seek.mode === 'new') {
            // One request owns the landing. While it is pending nothing else
            // reveals, scrolls or re-lands, and a refusal ends the jump.
            const { view, plan } = token.seek;
            const signal = token.controller ? token.controller.signal : new AbortController().signal;
            const refuse = (reason) => finish({ ok: false, reason });
            // A request that never settles ends the jump too: the legacy path must not take over.
            token.later(() => refuse('timeout'), Math.max(0, deadline - Date.now()));
            let request;
            try {
              request = view.seek(plan.target, signal);
            } catch (error) {
              DCS.log.warn('chat navigation seek failed', error);
              refuse('not-found');
              return;
            }
            Promise.resolve(request).then(
              (row) => {
                if (finished) return;
                if (!tokenActive(token)) { refuse(token.cancelled ? 'cancelled' : 'superseded'); return; }
                if (yieldReason !== '') { refuse(yieldReason); return; }
                // A refusal is Chat declining to place the row, not a stale view.
                if (!row || !row.isConnected) { refuse('not-found'); return; }
                settleSeekedRow(hit, token, needleSet, token.seek, row).then(finish, (error) => {
                  DCS.log.warn('chat navigation landing failed', error);
                  refuse('not-found');
                });
              },
              (error) => {
                if (finished) return;
                DCS.log.warn('chat navigation seek failed', error);
                refuse(tokenActive(token) ? 'not-found' : token.cancelled ? 'cancelled' : 'superseded');
              },
            );
            return;
          }
          const next = trackTargetRow(hit, needleSet, token, history);
          if (next?.folded) {
            finish({ ok: true, ...next });
            return;
          }
          if (tracked?.row !== next?.row) landedAt = 0;
          tracked = next;
        } else if (coverage === 'exhausted' || coverage === 'unsupported') {
          finish({ ok: false, reason: coverage });
          return;
        } else {
          tracked = null;
          if (coverage === 'older' || coverage === 'busy' || coverage === 'not-ready') startHistoryLoad(token);
          else if (coverage === 'ahead' || coverage === 'cached' || coverage === 'error') {
            finish({ ok: false, reason: coverage });
            return;
          }
          const loadStatus = token.loadResult?.status;
          if (loadStatus && loadStatus !== 'covered' && loadStatus !== 'exhausted') {
            finish({ ok: false, reason: loadStatus });
            return;
          }
        }
        if (!tracked) {
          landedAt = 0;
        } else if (rowLandedInPort(tracked.row)) {
          if (landedAt === 0) {
            landedAt = Date.now();
            // Re-align once more so the row sits at the reading line, not just
            // somewhere inside the viewport.
            DCS.dom.revealRange(null, tracked.row, { align: 'top', recorrect: !tracked.virtual });
            lastLandAt = Date.now();
          } else if (Date.now() - landedAt >= FIND_STICK_MS) {
            finish({ ok: true, ...tracked, matched: tracked.matched !== false });
            return;
          }
        } else {
          landedAt = 0;
          if (Date.now() - lastLandAt >= FIND_TICK_MS) {
            DCS.dom.revealRange(null, tracked.row, { align: 'top', recorrect: !tracked.virtual });
            lastLandAt = Date.now();
          }
        }
        token.later(tick, FIND_TICK_MS);
      };

      tick();
    });
  }

  /**
   * Build DOM needles from the click payload, `/session` hits, or `/message`.
   *
   * Two tiers: `context` needles carry the ~16 characters on each side of the
   * match (in snippet coordinates, clipped at the snippet edges) so the engine
   * can tell the indexed occurrence apart from the same word in visible body
   * text; `fallback` needles keep the previous looser snippet/message needles
   * for payloads without snippet coordinates and for markdown-heavy rows.
   *
   * @returns `{ context: string[], fallback: string[] }` (context first).
   */
  async function buildNeedles(hit, token) {
    const context = [];
    const fallback = [];
    const pushContext = (raw) => {
      const needle = normalizeNeedle(raw);
      if (needle.length < FIND_CONTEXT_NEEDLE_MIN_CHARS) return;
      if (!context.includes(needle) && !fallback.includes(needle)) context.push(needle);
    };
    const pushFallback = (raw) => {
      const needle = normalizeNeedle(raw);
      if (needle.length < FIND_NEEDLE_MIN_CHARS) return;
      if (!fallback.includes(needle) && !context.includes(needle)) fallback.push(needle);
    };
    const pushSnippet = (source) => {
      if (!source || typeof source.snippet !== 'string') return;
      const snippet = source.snippet;
      const matchStart = numberOrNull(source.matchStart);
      const matchLength = numberOrNull(source.matchLength) || 1;
      if (matchStart === null) {
        pushFallback(snippet.replace(/\u2026/g, ' '));
        return;
      }
      // Context window around the hit, clipped at the snippet's own edges.
      const from = Math.max(0, matchStart - FIND_CONTEXT_RADIUS_CHARS);
      const to = Math.min(snippet.length, matchStart + matchLength + FIND_CONTEXT_RADIUS_CHARS);
      if (to > from) pushContext(snippet.slice(from, to).replace(/\u2026/g, ' '));
      // Legacy loose needles stay as the compatibility fallback.
      pushFallback(snippet.replace(/\u2026/g, ' '));
      let offset = matchStart;
      if (snippet.charAt(0) === '\u2026') offset -= 1;
      const looseFrom = Math.max(0, offset - 24);
      const looseTo = Math.min(snippet.length, offset + matchLength + 40);
      if (looseTo > looseFrom) pushFallback(snippet.slice(looseFrom, looseTo).replace(/\u2026/g, ' '));
    };

    pushSnippet(hit);
    const state = getState();
    const query = state.query;
    if (query === '' || !hit || typeof hit.sessionId !== 'string') return { context, fallback };
    // A cached conversation has local text and the sidebar snippet only.
    const localOnly = () => ['cached', 'unavailable'].includes(dcsReadSessionHistory(ctx, hit.sessionId).availability);
    if (localOnly()) return { context, fallback };
    const options = {
      caseSensitive: hit.caseSensitive === true,
      wholeWord: hit.wholeWord === true,
      kinds: hit.kinds,
    };
    const cacheKey = [hit.sessionId, query, options.caseSensitive ? '1' : '0', options.wholeWord ? '1' : '0', options.kinds?.join(',') ?? ''].join('\u0000');
    const richEnough = context.length > 0 || fallback.length > 0;
    let hits = richEnough ? [] : needleCache.get(cacheKey) || null;
    if (hits === null) {
      try {
        const signal = token.controller?.signal;
        const payload = hit.hostId
          ? await DCS.api.remote(hit.hostId, 'sessionHits', { sessionId: hit.sessionId, query, options }, signal)
          : await DCS.api.sessionHits(hit.sessionId, query, options, signal);
        hits = Array.isArray(payload.hits) ? payload.hits : [];
        if (needleCache.size >= FIND_NEEDLE_CACHE_LIMIT) {
          const firstKey = needleCache.keys().next();
          if (!firstKey.done) needleCache.delete(firstKey.value);
        }
        needleCache.set(cacheKey, hits);
      } catch (error) {
        if (!token.cancelled && !(error && error.name === 'AbortError')) {
          DCS.log.debug('session hit enrichment failed; falling back to the query needle', error);
        }
        hits = null;
      }
    }
    if (hits !== null) {
      const wantedSeq = numberOrNull(hit.seq);
      const wantedAnchor = numberOrNull(hit.anchorSeq);
      const match = hits.find((candidate) => {
        if (!candidate) return false;
        if (wantedSeq !== null && numberOrNull(candidate.seq) === wantedSeq) return true;
        return wantedAnchor !== null && numberOrNull(candidate.anchorSeq) === wantedAnchor;
      });
      if (match) pushSnippet(match);
    }
    if (context.length === 0 && fallback.length === 0 && tokenActive(token) && !localOnly()) {
      const seq = numberOrNull(hit.seq);
      if (seq !== null) {
        try {
          const signal = token.controller?.signal;
          const message = hit.hostId
            ? await DCS.api.remote(hit.hostId, 'message', { sessionId: hit.sessionId, seq }, signal)
            : await DCS.api.message(hit.sessionId, seq, signal);
          if (message && message.found === true && typeof message.text === 'string') {
            const firstLine = message.text.split('\n').find((line) => line.trim() !== '') || message.text;
            pushFallback(firstLine);
          }
        } catch (error) {
          if (!token.cancelled && !(error && error.name === 'AbortError')) {
            DCS.log.debug('message enrichment failed; falling back to the query needle', error);
          }
        }
      }
    }
    return { context, fallback };
  }

  /** Open the bar in "jumping" state before the async pipeline starts. */
  function openForJump(payload) {
    const state = getState();
    if (!state.open) previousFocus = document.activeElement;
    cancelEarlier({ reset: true });
    currentRecords = [];
    rowCache = new WeakMap();
    affectedDom = new WeakMap();
    checkedWindow = null;
    clearHighlights();
    clearFlash();
    findBarStore.update((snapshot) => ({
      ...snapshot,
      open: true,
      query: payload.query,
      caseSensitive: payload.caseSensitive === true,
      wholeWord: payload.wholeWord === true,
      focusToken: snapshot.focusToken + 1,
      status: 'jumping',
      matches: [],
      currentIndex: -1,
      message: '',
      messageParams: null,
      jumpProgress: { phase: 'opening', seq: null, targetSeq: payload.targetSeq },
    }));
    startObservation();
  }

  /* ------------------------- collapsed-fold expansion --------------------- */

  /** Rows of the hit's turn, including rows currently inside collapsed folds. */
  function turnRowsIncludingHidden(hit) {
    const flow = activeFlow();
    const turn = numberOrNull(hit.turn);
    if (!flow || turn === null) return [];
    const rows = [];
    for (const row of flow.querySelectorAll(FIND_ROW_SELECTOR)) {
      if (row.isConnected && Number(row.dataset.chatTurn) === turn) rows.push(row);
    }
    return rows;
  }

  /** Whether a rendered row already exposes one of the given needles. */
  function rowContainsAnyNeedle(row, needles) {
    if (!row || !needles || needles.length === 0) return false;
    const text = rowVisibleText(row);
    if (text === '') return false;
    for (const needle of needles) {
      if (needle.length >= 4 && text.includes(needle)) return true;
    }
    return false;
  }

  /** Score how strongly one switch's visible card text matches the needles. */
  function toggleNeedleScore(button, cardRow, needleSet) {
    const scoreFor = (text, needle, weight) => {
      if (!text || !needle || needle.length < 4) return 0;
      if (text.includes(needle)) return weight * 10;
      const windows = [needle.slice(0, 32), needle.slice(0, 24), needle.slice(0, 16), needle.slice(0, 12)];
      for (const window of windows) {
        if (window.length >= 6 && text.includes(window)) return weight * 6;
      }
      if (needle.length > 20) {
        const middle = needle.slice(Math.max(0, Math.floor(needle.length / 2) - 6), Math.floor(needle.length / 2) + 6);
        if (middle.length >= 8 && text.includes(middle)) return weight * 4;
      }
      return 0;
    };
    const visibleText = rowVisibleText(cardRow);
    let score = 0;
    for (const needle of (needleSet && needleSet.context) || []) score = Math.max(score, scoreFor(visibleText, needle, 3));
    for (const needle of (needleSet && needleSet.fallback) || []) score = Math.max(score, scoreFor(visibleText, needle, 2));
    // Collapsed card bodies are still in the DOM (`hidden="until-found"`): use
    // the nearest small wrapper that contains the context text as a targeting
    // hint, so a tool card holding the indexed call wins over earlier cards
    // even when its header alone does not show the arguments.
    if (score < 30) {
      let node = button.parentElement;
      let depth = 0;
      while (node && depth < 6) {
        const hiddenText = normalizeForMatch(node.textContent || '');
        let hiddenScore = 0;
        for (const needle of (needleSet && needleSet.context) || []) hiddenScore = Math.max(hiddenScore, scoreFor(hiddenText, needle, 1));
        if (hiddenScore === 0) {
          for (const needle of (needleSet && needleSet.fallback) || []) hiddenScore = Math.max(hiddenScore, scoreFor(hiddenText, needle, 1));
        }
        if (hiddenScore > 0) {
          // Closer wrappers are the card itself; larger ancestors are weaker.
          score = Math.max(score, Math.max(1, 18 - depth * 2));
          break;
        }
        node = node.parentElement;
        depth += 1;
      }
    }
    return score;
  }

  /**
   * Collapsible switches of the hit's turn, in click order: rendered (outer)
   * switches first, then switches whose visible card text matches the context
   * needle (tool names/arguments often show in the collapsed header), then DOM
   * order. The official chat renders these as `div[aria-expanded]` or
   * `button[aria-expanded]` inside header rows, so the element tag is not
   * constrained; the owning turn is read from any `[data-chat-turn]` ancestor
   * (assistant-step rows included).
   */
  function collectExpandToggles(hit, needleSet, clicked) {
    const flow = activeFlow();
    if (!flow) return [];
    const turn = numberOrNull(hit.turn);
    const candidates = [];
    let index = 0;
    for (const button of flow.querySelectorAll(FIND_COLLAPSED_TOGGLE_SELECTOR)) {
      index += 1;
      if (!button || typeof button.getAttribute !== 'function' || typeof button.click !== 'function') continue;
      if (button.getAttribute('aria-expanded') !== 'false') continue;
      if (typeof button.hasAttribute === 'function' && button.hasAttribute('disabled')) continue;
      const turnRow = button.closest('[data-chat-turn]');
      if (!turnRow) continue;
      if (turn !== null && Number(turnRow.dataset.chatTurn) !== turn) continue;
      if (clicked.has(button)) continue;
      const cardRow = button.closest('[data-chat-anchor-key]') || turnRow;
      candidates.push({
        button,
        index,
        visible: DCS.dom.isRendered(button) ? 1 : 0,
        score: toggleNeedleScore(button, cardRow, needleSet),
      });
    }
    candidates.sort(
      (left, right) =>
        right.visible - left.visible || right.score - left.score || left.index - right.index,
    );
    return candidates;
  }

  /** The rendered step row a failed expand should fall back to. */
  function visibleTurnFallbackRow(hit) {
    const flow = activeFlow();
    const turn = numberOrNull(hit.turn);
    if (!flow || turn === null) return null;
    return pickFallbackRow(renderedRowsForTurn(flow, turn), hit.kind);
  }

  /**
   * Re-locate the precise target after a fold opened. The context needle wins;
   * when the rendered text only exposes the looser needles (markdown/tool-card
   * rendering differences), accept a loose match on a row other than the
   * look-alike row the patrol landed on before expanding.
   */
  function locateExpandedTarget(hit, needleSet, lookAlikeRow) {
    const contextFound = locateContextRow(hit, needleSet);
    if (contextFound) return contextFound;
    const fallbackNeedles = needleSet && Array.isArray(needleSet.fallback) ? needleSet.fallback : [];
    const looseFound = locateNeedleRows(hit, fallbackNeedles, lookAlikeRow || null);
    if (looseFound) return looseFound;
    // Without any needle the engine cannot disambiguate; keep the legacy
    // behaviour for payloads that only carry the bare query.
    if (needleSet && Array.isArray(needleSet.context) && needleSet.context.length > 0) return null;
    const legacy = resolveTargetRow(hit, needleSet);
    return legacy && legacy.matched ? legacy : null;
  }

  /** Fallback toast/message key by hit kind (tool output vs folded reasoning). */
  function fallbackMessageKey(hit) {
    return hit && hit.kind === 'tool' ? 'find.toolFallback' : 'find.expandedFallback';
  }

  /** Whether a row is a tool-call/tool-result row (the anchor a tool hit wants). */
  function isToolFlowRow(row) {
    const kind = row && row.dataset ? row.dataset.chatFlowKind || '' : '';
    return kind === 'tool-call' || kind === 'tool-result' || kind === 'tool';
  }

  /**
   * Fragment needles for content the transcript never renders in full: tool
   * output/arguments often survive only as a compact preview (command, tool
   * name) inside a tool row. Split the snippet on whitespace/punctuation, keep
   * 6–60 char fragments — 2/3-token merges first so `git status --short`
   * becomes matchable without its spaces — cap at 8, and prefer fragments that
   * carry the original query characters.
   */
  function buildLooseNeedles(hit) {
    const snippet = hit && typeof hit.snippet === 'string' ? hit.snippet.replace(/\u2026/g, ' ').trim() : '';
    if (snippet === '') return [];
    const tokens = snippet
      .split(/[\s`*_~#>|[\]()!，。：；、"'{}\-]+/u)
      .map((token) => normalizeForMatch(token))
      .filter((token) => token.length > 0);
    if (tokens.length === 0) return [];
    const queryNeedle = normalizeForMatch(normalizeQueryText(getState().query));
    const queryHead = queryNeedle.slice(0, Math.min(4, queryNeedle.length));
    const rank = (value) => {
      if (queryNeedle.length >= 2 && value.includes(queryNeedle)) return 2;
      if (queryHead.length >= 2 && value.includes(queryHead)) return 1;
      return 0;
    };
    const collected = [];
    const push = (value) => {
      if (!value) return;
      if (value.length < FIND_LOOSE_NEEDLE_MIN_CHARS) return;
      const trimmed =
        value.length > FIND_LOOSE_NEEDLE_MAX_CHARS ? value.slice(0, FIND_LOOSE_NEEDLE_MAX_CHARS) : value;
      if (!collected.includes(trimmed)) collected.push(trimmed);
    };
    for (let size = 3; size >= 2; size -= 1) {
      for (let index = 0; index + size <= tokens.length; index += 1) {
        push(tokens.slice(index, index + size).join(''));
      }
    }
    for (const token of tokens) push(token);
    collected.sort((left, right) => rank(right) - rank(left));
    return collected.slice(0, FIND_LOOSE_NEEDLE_LIMIT);
  }

  function getLooseNeedles(hit, needleSet) {
    if (needleSet && Array.isArray(needleSet.loose)) return needleSet.loose;
    const loose = buildLooseNeedles(hit);
    if (needleSet && typeof needleSet === 'object') needleSet.loose = loose;
    return loose;
  }

  /**
   * Last-resort row locator for hits whose text never reaches the transcript:
   * search the target turn's visible rows first, then every visible leaf row of
   * the active flow, for a loose snippet fragment. Kind-preferred (tool hits
   * favour tool-call/tool-result rows) and bounded by
   * FIND_LOOSE_ROW_SCAN_LIMIT so the probe stays inside its 1.5s budget.
   * @returns `{ ok: true, row, matched: true, looseFallback: true, fallbackKey }`.
   */
  function locateLooseRow(hit, needleSet) {
    const loose = getLooseNeedles(hit, needleSet);
    if (loose.length === 0) return null;
    const flow = activeFlow();
    if (!flow) return null;
    const caseSensitive = hit.caseSensitive === true;
    const fallbackKey = fallbackMessageKey(hit);
    const prepare = (rows) => {
      const prepared = [];
      for (const row of rows) {
        if (prepared.length >= FIND_LOOSE_ROW_SCAN_LIMIT) break;
        const text = rowVisibleText(row);
        if (text === '') continue;
        prepared.push({ row, text: caseSensitive ? text : text.toLowerCase() });
      }
      return prepared;
    };
    const pick = (prepared) => {
      for (const needle of loose) {
        const target = caseSensitive ? needle : needle.toLowerCase();
        const candidates = [];
        for (const item of prepared) {
          if (item.text.includes(target)) candidates.push(item.row);
        }
        const row = pickBestRow(candidates, hit.kind);
        if (row) return row;
      }
      return null;
    };
    const turn = numberOrNull(hit.turn);
    const turnRows = turn === null ? [] : renderedRowsForTurn(flow, turn);
    const turnFound = pick(prepare(turnRows));
    if (turnFound) return { ok: true, row: turnFound, matched: true, looseFallback: true, fallbackKey };
    const scanRows = [];
    for (const row of flow.querySelectorAll(FIND_ROW_SELECTOR)) {
      if (scanRows.length >= FIND_LOOSE_ROW_SCAN_LIMIT) break;
      if (!DCS.dom.isRendered(row)) continue;
      if (row.querySelector(FIND_ROW_SELECTOR) !== null) continue;
      scanRows.push(row);
    }
    const flowFound = pick(prepare(scanRows));
    if (flowFound) return { ok: true, row: flowFound, matched: true, looseFallback: true, fallbackKey };
    return null;
  }

  /**
   * Expand collapsed folds of the hit's turn until the *context* needle becomes
   * findable in a rendered row. Bounded by FIND_EXPAND_CLICK_LIMIT clicks,
   * FIND_EXPAND_SETTLE_MS per click and FIND_EXPAND_BUDGET_MS in total; the jump
   * token is checked before every step so cancel/close stops it immediately.
   * @returns `{ row, matched: true }` or null.
   */
  async function expandCollapsedTarget(hit, token, needleSet, lookAlikeRow, findExpanded) {
    const locate = findExpanded ?? (() => locateExpandedTarget(hit, needleSet, lookAlikeRow));
    if (turnRowsIncludingHidden(hit).length === 0) return null;
    const deadline = Date.now() + FIND_EXPAND_BUDGET_MS;
    const clicked = new WeakSet();
    for (let attempt = 0; attempt < FIND_EXPAND_CLICK_LIMIT; attempt += 1) {
      if (!tokenActive(token) || Date.now() >= deadline) return null;
      const candidates = collectExpandToggles(hit, needleSet, clicked);
      if (candidates.length === 0) {
        // No untouched switch left. The fold may still be animating/settling
        // (or a click already revealed the text): give it one grace window
        // before declaring the expand step a failure.
        const immediate = locate();
        if (immediate) return immediate;
        await sleep(FIND_EXPAND_SETTLE_MS);
        if (!tokenActive(token) || Date.now() >= deadline) return null;
        return locate();
      }
      const candidate = candidates[0];
      clicked.add(candidate.button);
      setJumpProgress({
        phase: 'expanding',
        seq: loadedFirstSeq(token.sessionId),
        targetSeq: token.targetSeq,
      });
      try {
        candidate.button.click();
      } catch (error) {
        DCS.log.debug('expand toggle click failed', error);
      }
      await sleep(FIND_EXPAND_SETTLE_MS);
      if (!tokenActive(token) || Date.now() >= deadline) return null;
      const resolved = locate();
      if (resolved) return resolved;
    }
    return null;
  }

  async function expandExactFold(hit, token, needleSet, target) {
    const locate = () => {
      const flow = activeFlow();
      const needles = orderedNeedles(needleSet);
      const query = normalizeForMatch(normalizeQueryText(getState().query));
      if (needles.length === 0 || target.row.dataset.chatGroupPart === 'reasoning') needles.push(query);
      const rows = Array.from(flow?.querySelectorAll(FIND_ROW_SELECTOR) ?? []);
      const row = rows.find((candidate) => candidate.dataset.chatAnchorKey === target.row.dataset.chatAnchorKey
        && target.rowHasTarget(candidate)
        && DCS.dom.isRendered(candidate)
        && needles.some((needle) => rowTextIncludes(candidate, needle, hit.caseSensitive === true)));
      return row ? { row, matched: true } : null;
    };
    const expanded = await expandCollapsedTarget(hit, token, needleSet, target.row, locate);
    if (expanded) return { ok: true, ...expanded, expanded: true };
    if (!tokenActive(token)) return { ok: false, reason: 'cancelled' };
    const flow = activeFlow();
    const rows = Array.from(flow?.querySelectorAll(FIND_ROW_SELECTOR) ?? []);
    // A preview can be a visible ancestor group or another fragment of the
    // same Node, but never a different message with coincidentally similar text.
    const visible = rows.filter(DCS.dom.isRendered);
    const preview = pickDeepest(visible.filter((row) => row === target.row || row.contains(target.row)))
      ?? visible.find((row) => target.row.dataset.chatNodeKey !== undefined
        && row.dataset.chatNodeKey === target.row.dataset.chatNodeKey);
    return preview
      ? { ok: true, row: preview, matched: false, expandFailed: true, suppressCurrentMatch: true, fallbackKey: fallbackMessageKey(hit) }
      : { ok: false, reason: 'folded', fallbackKey: 'find.foldedUnavailable' };
  }

  /**
   * Jump post-step for folded content. The trigger is the *context* needle's
   * visibility, not the bare query: a thinking/tool hit whose word also occurs
   * in visible body text must still expand, otherwise the jump lands on the
   * look-alike line. On failure the patrol result is kept (flagged
   * `expandFailed` when it was only a look-alike) so the caller can land on the
   * step and explain.
   */
  async function maybeExpandJumpTarget(hit, token, needleSet, baseResult) {
    if (!tokenActive(token)) return baseResult;
    const coverage = jumpCoverage(token);
    if (coverage !== 'covered' || !baseResult?.ok || !activeFlow()) {
      return { ok: false, reason: baseResult?.reason ?? coverage };
    }
    if (baseResult.virtual) return baseResult;
    if (baseResult.folded) return expandExactFold(hit, token, needleSet, baseResult);
    const baseMatched = Boolean(baseResult && baseResult.ok && baseResult.matched);
    const baseRow = baseResult && baseResult.ok ? baseResult.row : null;
    const contextNeedles = (needleSet && needleSet.context) || [];
    const contextVisible = baseRow ? rowContainsAnyNeedle(baseRow, contextNeedles) : false;
    const collapsedKind = FIND_COLLAPSED_KINDS.has(hit.kind);
    // Only a collapsed kind may veto an already-matched visible row: for
    // ordinary kinds the context needle is a preference, not a requirement.
    const contextAmbiguous = collapsedKind && contextNeedles.length > 0 && baseMatched && !contextVisible;
    const needsExpansion = !baseMatched || contextAmbiguous;

    let result = baseResult;
    if (needsExpansion && (collapsedKind || token.targetSeq === null) && turnRowsIncludingHidden(hit).length > 0) {
      const expanded = await expandCollapsedTarget(hit, token, needleSet, baseRow);
      if (!tokenActive(token)) return result;
      if (expanded) {
        result = { ok: true, row: expanded.row, matched: true, expanded: true };
      } else if (baseResult && baseResult.ok && baseResult.matched !== true) {
        result = { ...baseResult, expandFailed: true, fallbackKey: fallbackMessageKey(hit) };
      } else if (baseResult && baseResult.ok && contextAmbiguous) {
        // The visible look-alike is not the indexed hit: land on the step row.
        const stepRow = visibleTurnFallbackRow(hit) || baseRow;
        result = {
          ...baseResult,
          matched: false,
          row: stepRow,
          expandFailed: true,
          fallbackKey: fallbackMessageKey(hit),
        };
      }
    }
    if (!tokenActive(token)) return result;

    // Loose-needle fallback: tool output/arguments may never be rendered in
    // full, but a compact row keeps a recognisable preview (the command, the
    // tool name). Land that row instead of an unrelated step.
    const landedRow = result && result.ok ? result.row : null;
    const landedKindOk = landedRow
      ? hit.kind === 'tool'
        ? isToolFlowRow(landedRow)
        : rowKindScore(landedRow, hit.kind) > 0
      : false;
    const needsLoose = FIND_COLLAPSED_KINDS.has(hit.kind)
      && (!result || !result.ok || result.matched !== true || result.expandFailed === true
        || (hit.kind === 'tool' && !landedKindOk));
    if (needsLoose) {
      const deadline = Date.now() + FIND_LOOSE_BUDGET_MS;
      const loose = locateLooseRow(hit, needleSet);
      if (!tokenActive(token)) return result;
      const looseKindOk = loose
        ? hit.kind === 'tool'
          ? isToolFlowRow(loose.row)
          : rowKindScore(loose.row, hit.kind) > 0
        : false;
      const betterThanCurrent =
        loose !== null &&
        Date.now() <= deadline &&
        (!result || !result.ok || result.matched !== true || result.expandFailed === true || looseKindOk);
      if (betterThanCurrent) return loose;
    }
    return result;
  }

  /** Mirrors `normalizeForMatch` while keeping normalized-index → raw-offset map. */
  function normalizeRowWithMap(raw) {
    const collapsed = collapseRowRaw(raw, true);
    let text = '';
    const map = [];
    for (let index = 0; index < collapsed.text.length; index += 1) {
      const char = collapsed.text.charAt(index);
      if (FIND_NORMALIZE_NOISE_CHAR_RE.test(char)) continue;
      text += char;
      map.push(collapsed.map[index]);
    }
    return { text, map };
  }

  /** First normalized-text index whose raw offset is >= `rawIndex` (map ascending). */
  function normalizedIndexForRaw(map, rawIndex) {
    let low = 0;
    let high = map.length - 1;
    let result = map.length;
    while (low <= high) {
      const middle = (low + high) >> 1;
      if (map[middle] >= rawIndex) {
        result = middle;
        high = middle - 1;
      } else {
        low = middle + 1;
      }
    }
    return result;
  }

  /**
   * Choose the query match that belongs to the context needle (the target
   * occurrence), not just the first match in the row. Used after expanding a
   * fold so `currentIndex`/the revealed Range point at the indexed hit.
   */
  function findContextMatchIndex(records, row, contextNeedles, part) {
    if (!row || !Array.isArray(records) || records.length === 0) return -1;
    if (!contextNeedles || contextNeedles.length === 0) return -1;
    const rowIndices = [];
    for (let index = 0; index < records.length; index += 1) {
      if (records[index].row === row && (!part || records[index].rowKey === part.rowKey)) rowIndices.push(index);
    }
    if (rowIndices.length === 0) return -1;
    if (rowIndices.length === 1) return rowIndices[0];
    let segments = null;
    try {
      segments = collectRowSegments(row, part);
    } catch (error) {
      segments = null;
    }
    if (!segments) return rowIndices[0];
    const normalized = normalizeRowWithMap(segments.raw);
    if (!normalized.text) return rowIndices[0];
    let best = -1;
    let bestDistance = Infinity;
    for (const needle of contextNeedles) {
      let from = 0;
      for (;;) {
        const at = normalized.text.indexOf(needle, from);
        if (at < 0) break;
        const middle = at + Math.floor(needle.length / 2);
        for (const index of rowIndices) {
          const record = records[index];
          const rawStart = record.key ? record.domStart ?? -1 : record.rawStart;
          const position = rawStart >= 0 ? normalizedIndexForRaw(normalized.map, rawStart) : -1;
          const distance = position < 0 ? Infinity : Math.abs(position - middle);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        }
        from = at + Math.max(1, needle.length);
      }
    }
    return best;
  }

  /** Apply the final outcome of one jump to the bar. */
  function applyJumpResult(token, result, hit, needleSet) {
    if (!result || !result.ok) {
      const reason = result ? result.reason : 'timeout';
      if (reason === 'cancelled' || reason === 'superseded') return;
      // A placement that lost its authorization ends like a yield: the bar returns
      // to idle without a failure notice, because nothing failed for the reader.
      const yielded = reason === 'user' || reason === 'typing' || reason === 'seek-invalidated';
      findBarStore.update((snapshot) => ({
        ...snapshot,
        status: yielded ? 'idle' : 'not-found',
        jumpProgress: null,
        message: '',
        messageParams: null,
      }));
      rescan({ scroll: false });
      if (yielded) return; // the user scrolled or started typing: just yield
      const historyMessage = historyViewMessage();
      if (historyMessage || reason === 'unavailable' || reason === 'invalidated') {
        showToast({ text: t(historyMessage || 'find.historyUnavailable'), tone: 'error' });
      } else if (reason === 'folded' || reason === 'inherited-folded') {
        const key = reason === 'inherited-folded' ? 'find.inheritedFolded' : result.fallbackKey;
        patchState({ message: key, messageParams: null, currentIndex: -1 });
        paintHighlights(currentRecords, null);
        showToast({ text: t(key), tone: 'info' });
      } else if (token.loadResult?.error) {
        showToast({ text: t('find.failed', { message: errorText(token.loadResult.error) }), tone: 'error' });
      } else if (['error', 'no-progress', 'busy', 'cached', 'not-ready', 'older', 'ahead', 'timeout'].includes(reason)) {
        showToast({ text: t('find.historyRetry'), tone: 'error' });
      } else {
        showToast({ text: t('find.notFound'), tone: 'error' });
      }
      return;
    }

    const flow = activeFlow();
    // A row Chat placed is only still valid while its own view, session and
    // authorized Node hold; the legacy path keeps its coverage check.
    const authorized = result.seeked
      ? seekedPlacement(hit, result.plan, token.sessionId, result.view, result.row) !== null
      : jumpCoverage(token) === 'covered' && (token.region?.root ?? flow)?.contains?.(result.row) === true;
    if (!flow || !authorized) {
      // A placement that stopped being authorized while the jump settled is not
      // a landing, and it ends quietly instead of reporting a failure.
      applyJumpResult(token, { ok: false, reason: result.seeked ? 'seek-invalidated' : 'not-ready' }, hit);
      return;
    }
    findBarStore.update((snapshot) => ({
      ...snapshot,
      status: result.expandFailed ? 'landed' : result.matched ? 'landed' : 'not-found',
      jumpProgress: null,
      message: '',
      messageParams: null,
    }));
    flashRow(result.row);
    rescan({ preferRow: result.row, preferKey: token.virtual?.part?.rowKey, strictPreferRow: true, scroll: false });
    // A sidebar jump does its own scan. Previous must be able to page before
    // any later MutationObserver notification (there might not be one).
    if (result.virtual) checkedWindow = captureCheckedWindow(flow);
    const snapshot = getState();
    const fallbackKey = result.fallbackKey || fallbackMessageKey(hit);
    const usedFallback = result.expandFailed === true || result.looseFallback === true;
    let landingIndex = snapshot.currentIndex;
    if (result.suppressCurrentMatch) {
      landingIndex = -1;
      patchState({ currentIndex: -1 });
    }
    // The query alone is ambiguous ("Let me" in both reasoning and body): pick
    // the match whose neighbourhood carries the context needle instead of the
    // first match of the row.
    if (
      result.matched &&
      !result.looseFallback &&
      landingIndex >= 0 &&
      needleSet &&
      Array.isArray(needleSet.context) &&
      needleSet.context.length > 0
    ) {
      const contextIndex = findContextMatchIndex(currentRecords, result.row, needleSet.context, token.virtual?.part);
      if (contextIndex >= 0 && contextIndex !== landingIndex) {
        landingIndex = contextIndex;
        findBarStore.update((current) => ({ ...current, currentIndex: contextIndex }));
        paintHighlights(currentRecords, currentRecords[contextIndex]);
      }
    }
    let message = snapshot.message;
    let messageParams = snapshot.messageParams;
    if (usedFallback) {
      // Collapsed content / tool output we cannot render: explain where the
      // hit actually is instead of pretending the message disappeared.
      message = fallbackKey;
      messageParams = null;
    } else if (!result.matched) {
      message = 'find.notFound';
      messageParams = null;
    } else if (landingIndex < 0 && snapshot.matches.length > 0) {
      message = 'find.extra.noMatchInRow';
      messageParams = null;
    }
    findBarStore.update((current) => ({ ...current, message, messageParams }));
    paintHighlights(currentRecords, landingIndex >= 0 ? currentRecords[landingIndex] : null);
    // A row Chat already placed never asks the legacy reveal path again: that
    // path could mount a different row or emit its own landing notice.
    const landRecord = (record) => (result.seeked
      ? DCS.dom.revealRange(record.range ?? null, result.row, { align: 'top', recorrect: false })
      : revealRecord(record, 'top'));
    const landRow = () => (result.row
      ? DCS.dom.revealRange(null, result.row, { align: 'top', recorrect: !result.seeked && !result.virtual })
      : false);
    if (usedFallback) {
      // Land the row itself; when the row still exposes the original query,
      // reveal that occurrence at the top so the reader sees the preview text.
      if (landingIndex >= 0) landRecord(currentRecords[landingIndex]);
      else landRow();
      showToast({ text: t(fallbackKey), tone: 'info' });
    } else if (!result.matched) {
      showToast({ text: t('find.notFound'), tone: 'error' });
    } else if (landingIndex >= 0) {
      // Jump landing: the first visible line should be the matched text.
      landRecord(currentRecords[landingIndex]);
    } else {
      landRow();
    }
    // Chat places a requested row without its own landing notice, so the one
    // notification the legacy reveal path emits is sent here, once, and only
    // when the indexed text is actually highlighted.
    if (result.seeked && landingIndex >= 0 && !token.landedNotified) {
      token.landedNotified = true;
      result.row.dispatchEvent(new Event('dsh:chat-search-landed', { bubbles: true }));
    }
    if (hit && typeof hit.title === 'string' && hit.title !== '') {
      DCS.log.debug('landed hit in session', hit.title);
    }
  }

  /**
   * Jump to one indexed hit: open the session, page history, patrol-land the
   * row, then adopt it as the find bar's current match.
   * Published as `DCS.handlers.jumpToHit`.
   */
  async function jumpToHit(hit) {
    if (!hit || typeof hit.sessionId !== 'string' || hit.sessionId === '') return;
    if (hit.surface === 'shadowed') {
      cancelActiveJump({ silent: true });
      showToast({ text: t('find.notFound'), tone: 'error' });
      return;
    }
    // A jump may start from the sidebar panel page, which covers the
    // conversation. Even when the target session is already the main view no
    // `openSession` runs, so the transcript would never become visible and the
    // landing patrol would time out. Return to the Conversation first.
    try {
      if (ctx.layout.panelInfo.getSnapshot().activePanelId !== null) ctx.layout.selectPanel(null);
    } catch (error) {
      DCS.log.debug('could not leave the panel page before jumping', error);
    }
    const sessionId = hit.sessionId;
    const targetSeq = numberOrNull(hit.anchorSeq) !== null ? numberOrNull(hit.anchorSeq) : numberOrNull(hit.seq);
    const query =
      typeof hit.query === 'string' && hit.query !== ''
        ? hit.query
        : typeof hit.text === 'string'
          ? hit.text
          : '';
    const token = beginJumpToken();
    token.sessionId = sessionId;
    token.targetSeq = targetSeq;
    token.hit = hit;
    openForJump({
      query,
      caseSensitive: hit.caseSensitive === true,
      wholeWord: hit.wholeWord === true,
      targetSeq,
    });
    try {
      if (currentSessionId() !== sessionId) {
        DCS.sessions.open(ctx, sessionId);
        await DCS.sessions.waitForMainView(ctx, sessionId, {
          timeoutMs: FIND_OPEN_TIMEOUT_MS,
          signal: token.controller ? token.controller.signal : undefined,
        });
        // Give React one commit to swap the conversation view's DOM before the
        // probe walks rows: a stale previous-session flow would otherwise answer
        // with a same-numbered turn from the wrong transcript.
        if (tokenActive(token)) await sleep(120);
      }
      if (!tokenActive(token)) return;
      const flowReady = await waitForFlow(token, FIND_FLOW_READY_TIMEOUT_MS);
      if (!tokenActive(token)) return;
      if (!flowReady) {
        applyJumpResult(token, { ok: false, reason: 'timeout' }, hit);
        return;
      }
      if (jumpCoverage(token) === 'inherited-folded') {
        applyJumpResult(token, { ok: false, reason: 'inherited-folded' }, hit);
        return;
      }
      const needleSet = await buildNeedles(hit, token).catch(() => emptyNeedleSet());
      if (!tokenActive(token)) return;
      setJumpProgress({ phase: 'loading', seq: loadedFirstSeq(sessionId), targetSeq });
      const result = await patrolTarget(hit, token, needleSet);
      if (!tokenActive(token)) return;
      // Collapsed thinking/tool content: after the history load settled, try
      // expanding the hit's turn before giving up on the exact text. The
      // trigger is the context needle's visibility (a same word in body text
      // must not satisfy a reasoning/tool hit). A row Chat already placed owns
      // its own disclosures, so the legacy expand/loose fallback never runs for it.
      const settled = token.seek?.mode === 'new' ? result : await maybeExpandJumpTarget(hit, token, needleSet, result);
      if (!tokenActive(token)) return;
      applyJumpResult(token, settled, hit, needleSet);
    } catch (error) {
      if (token.cancelled || !tokenActive(token)) return;
      if (error && error.name === 'AbortError') return;
      DCS.log.warn('jump to hit failed', error);
      clearFlash();
      findBarStore.update((snapshot) => ({ ...snapshot, status: 'failed', jumpProgress: null }));
      showToast({ text: t('find.failed', { message: errorText(error) }), tone: 'error' });
    } finally {
      token.clear();
      abortJumpController(token);
      if (activeJump === token) activeJump = null;
    }
  }

  /* ------------------------------ open / close ---------------------------- */

  function focusInputSoon() {
    const attempt = () => {
      if (!inputElement) return;
      if (document.activeElement === inputElement) return;
      DCS.dom.focus(inputElement);
      try {
        inputElement.select();
      } catch (error) {
        DCS.log.debug('select find input failed', error);
      }
    };
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => requestAnimationFrame(attempt));
    } else {
      setTimeout(attempt, 0);
    }
    // Safety net for a slow first slot render: retry once after the commit.
    setTimeout(attempt, 120);
  }

  /** Open (or refocus) the find bar. Published as `DCS.handlers.openFindBar`. */
  function openFindBar(query, options) {
    const opts = options || {};
    if (activeJump !== null) cancelActiveJump({ silent: true, keepUi: true });
    const state = getState();
    if (!state.open) previousFocus = document.activeElement;
    const nextQuery = typeof query === 'string' ? query : state.query;
    const caseSensitive = typeof opts.caseSensitive === 'boolean' ? opts.caseSensitive : state.caseSensitive;
    const wholeWord = typeof opts.wholeWord === 'boolean' ? opts.wholeWord : state.wholeWord;
    if (nextQuery !== state.query || caseSensitive !== state.caseSensitive || wholeWord !== state.wholeWord) {
      cancelEarlier({ reset: true });
    }
    findBarStore.update((snapshot) => ({
      ...snapshot,
      open: true,
      query: nextQuery,
      caseSensitive,
      wholeWord,
      focusToken: snapshot.focusToken + 1,
      status: 'idle',
      message: '',
      messageParams: null,
      jumpProgress: null,
    }));
    startObservation();
    void scanInBatches({ scroll: nextQuery.trim() !== '' }).catch((error) => DCS.log.warn('find scan failed', error));
    focusInputSoon();
    return true;
  }

  /** Close the bar: stop jumping, drop highlights/flash, restore focus. */
  function closeFindBar() {
    cancelActiveJump({ silent: true, keepUi: true });
    cancelEarlier({ reset: true });
    const state = getState();
    const focusWasInside =
      barElement !== null &&
      document.activeElement instanceof Node &&
      typeof barElement.contains === 'function' &&
      barElement.contains(document.activeElement);
    const restoreTarget = previousFocus && previousFocus.isConnected ? previousFocus : null;
    previousFocus = null;
    clearFlash();
    clearHighlights();
    stopObservation();
    currentRecords = [];
    clearToast();
    findBarStore.update((snapshot) => ({
      ...snapshot,
      open: false,
      status: 'idle',
      matches: [],
      currentIndex: -1,
      message: '',
      messageParams: null,
      jumpProgress: null,
    }));
    if (focusWasInside) {
      if (restoreTarget) DCS.dom.focus(restoreTarget);
      else if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    }
    return true;
  }

  function setQuery(value) {
    const next = String(value == null ? '' : value);
    if (getState().query === next) return;
    if (getState().status === 'jumping') cancelActiveJump({ silent: true, keepUi: true });
    cancelEarlier({ reset: true });
    clearFlash();
    findBarStore.update((snapshot) => ({
      ...snapshot,
      query: next,
      status: 'idle',
      message: '',
      messageParams: null,
      jumpProgress: null,
    }));
    if (composing) return;
    scheduleRescan(FIND_TYPE_DEBOUNCE_MS);
  }

  function setComposing(value) {
    composing = value === true;
    if (!composing) scheduleRescan(0);
  }

  function toggleOption(name) {
    if (name !== 'caseSensitive' && name !== 'wholeWord') return;
    if (getState().status === 'jumping') cancelActiveJump({ silent: true, keepUi: true });
    cancelEarlier({ reset: true });
    clearFlash();
    const previousRecord = currentRecord();
    const previousIndex = getState().currentIndex;
    findBarStore.update((snapshot) => ({
      ...snapshot,
      [name]: !snapshot[name],
      status: 'idle',
      message: '',
      messageParams: null,
      jumpProgress: null,
    }));
    void scanInBatches({ previousRecord, previousIndex, scroll: true }).catch((error) => DCS.log.warn('find scan failed', error));
  }

  /* -------------------------------- keyboard ------------------------------ */

  function hasBlockingDialog() {
    const dialog = document.querySelector('[role="dialog"][aria-modal="true"], [aria-modal="true"][role="dialog"]');
    if (!dialog) return false;
    if (barElement !== null && typeof barElement.contains === 'function' && barElement.contains(dialog)) return false;
    return !dialog.contains(barElement);
  }

  // Capture runs before native preview and editor shortcuts. Only claim keys
  // from the main transcript or its find bar. A body target is normal after
  // clicking non-focusable message text.
  function ownsFindKey(event) {
    const target = event.composedPath?.()[0] ?? event.target ?? document.activeElement;
    if (target && (target === inputElement || (target.nodeType && barElement?.contains(target)))) return true;
    if (ctx.layout.panelInfo.getSnapshot().activePanelId != null) return false;
    const sessionId = currentSessionId();
    if (!sessionId || !mountedFlow(sessionId)) return false;
    if (!target || target === document || target === document.body || target === document.documentElement) return true;
    const owner = target.closest?.('[data-conversation-session]');
    return owner?.getAttribute('data-conversation-session') === sessionId
      && owner.getAttribute('data-conversation-variant') !== 'embedded';
  }

  function onKeydown(event) {
    if (!event || event.defaultPrevented === true) return;
    if (event.isComposing === true || event.keyCode === 229) return;

    const mod = event.metaKey || event.ctrlKey;
    if (mod && !event.altKey && !event.shiftKey && (event.key === 'f' || event.key === 'F')) {
      if (hasBlockingDialog() || !ownsFindKey(event)) return;
      event.preventDefault();
      if (typeof event.stopPropagation === 'function') event.stopPropagation();
      if (!getState().open) {
        const state = getState();
        openFindBar(state.query, { caseSensitive: state.caseSensitive, wholeWord: state.wholeWord });
      } else {
        findBarStore.update((snapshot) => ({ ...snapshot, focusToken: snapshot.focusToken + 1 }));
        startObservation();
      }
      return;
    }

    if (!getState().open) return;

    if (event.key === 'Escape') {
      if (hasBlockingDialog() || !ownsFindKey(event)) return;
      event.preventDefault();
      if (typeof event.stopPropagation === 'function') event.stopPropagation();
      closeFindBar();
      return;
    }

    if (event.key === 'Enter') {
      const isInputTarget =
        inputElement !== null && event.target === inputElement
          ? true
          : inputElement !== null && event.target instanceof Node && inputElement.contains(event.target);
      if (!isInputTarget) return;
      event.preventDefault();
      if (typeof event.stopPropagation === 'function') event.stopPropagation();
      void navigate(event.shiftKey ? -1 : 1).catch((error) => DCS.log.warn('find navigation failed', error));
    }
  }

  /* ------------------------------- runtime API ---------------------------- */

  const runtime = {
    store: findBarStore,
    cancelJump: () => {
      // User cancel (requirements §4.1): stop paging feedback, stay exactly
      // where the reader is, and leave no highlight behind — closing the bar
      // clears the CSS highlight ranges and the row flash. A toast confirms it.
      const wasJumping = cancelActiveJump({ silent: true });
      closeFindBar();
      if (wasJumping) showToast({ text: t('find.cancelled'), tone: 'info' });
    },
    close: () => {
      closeFindBar();
    },
    navigate: (delta) => {
      void navigate(delta > 0 ? 1 : -1).catch((error) => DCS.log.warn('find navigation failed', error));
    },
    open: openFindBar,
    jumpToHit,
    setQuery,
    setComposing,
    toggleOption,
    getInputElement: () => inputElement,
    getBarElement: () => barElement,
    setInputElement: (node) => {
      inputElement = node;
    },
    setBarElement: (node) => {
      barElement = node;
    },
    showToast,
    clearToast,
  };
  findBarRuntime = runtime;

  /* ------------------------------- lifecycle ------------------------------ */

  // The slot registration is owned by `slots.inject`; the callback returns the
  // disposer of `slots.register` for the declaration's lifetime.
  ctx.slots.inject('shell.overlay', () =>
    ctx.slots.register(
      {
        name: 'shell.overlay',
        id: 'conversation-search-findbar',
        locale: DCS.NS,
      },
      FindBarOverlay,
    ),
  );

  DCS.handlers.jumpToHit = jumpToHit;
  DCS.handlers.openFindBar = openFindBar;
  DCS.handlers.toast = showToast;

  function dispose() {
    stopObservation();
    cancelEarlier({ reset: true });
    if (toastTimer !== null) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    cancelActiveJump({ silent: true, keepUi: true });
    clearFlash();
    clearHighlights();
    currentRecords = [];
    needleCache.clear();
    findBarToastStore.set({ id: ++toastSerial, text: '', tone: 'info' });
    if (DCS.handlers.jumpToHit === jumpToHit) delete DCS.handlers.jumpToHit;
    if (DCS.handlers.openFindBar === openFindBar) delete DCS.handlers.openFindBar;
    if (DCS.handlers.toast === showToast) delete DCS.handlers.toast;
    findBarRuntime = null;
    inputElement = null;
    barElement = null;
  }

  ctx.effect(() => {
    window.addEventListener('keydown', onKeydown, true);
    return () => {
      window.removeEventListener('keydown', onKeydown, true);
      dispose();
    };
  }, 'conversation-search: find bar runtime');

  return {
    store: findBarStore,
    toastStore: findBarToastStore,
    jumpToHit,
    openFindBar,
    closeFindBar,
    showToast,
    // The older-navigation UI supplies a verified Chat commit and scan in the next phase.
    searchEarlier: ({ beyondWindow, checkPage }) => {
      const state = getState();
      if (!state.open || state.status === 'jumping' || normalizeQueryText(state.query) === '' || !activeFlow()) {
        return Promise.resolve({ status: 'not-ready', pages: 0 });
      }
      return historyPager.searchEarlier({
        sessionId: currentSessionId(),
        scope: findScope(state),
        beyondWindow,
        checkPage,
      });
    },
    cancelEarlierSearch: () => cancelEarlier(),
    getState: () => getState(),
  };
};

    /* ===== client/src/90-apply.js ===== */
/* ------------------------------------------------------------------------- *
 * dsh-conversation-search — client entry (part 90).
 *
 * Wires the shared runtime to the Host GUI: registers dictionaries, injects
 * the stylesheet, then starts the sidebar search panel and the floating
 * in-conversation find bar. The bundle factory is created by build-client.mjs;
 * this file only defines the apply() the factory returns.
 * ------------------------------------------------------------------------- */

/** Client services this plugin needs before it may activate. */
const inject = ['slots', 'locale', 'layout', 'sessions', 'uiWorkspace', 'uiConversation'];

/**
 * Mount both halves of the browser UI.
 * @param ctx - client root context.
 */
function apply(ctx) {
  DCS.ctx = ctx;

  ctx.effect(
    () => ctx.locale.register(DCS.NS, { zh: DCS.zh, en: DCS.en }),
    'conversation-search: dictionaries',
  );
  try {
    DCS.t = ctx.locale.bind(DCS.NS);
  } catch (error) {
    DCS.log.warn('locale binding failed, falling back to keys', error);
  }

  ctx.effect(() => {
    DCS.injectStyles();
    return () => {
      const tag = DCS.styleTag;
      DCS.styleTag = null;
      if (tag && tag.isConnected) tag.remove();
    };
  }, 'conversation-search: styles');

  // Optional highlighter overrides: a reader can set the CSS variables from
  // devtools/localStorage and keep their own marker colour after a reload.
  //   localStorage.setItem('dsh-conversation-search.highlight',
  //     JSON.stringify({ matchBg: '#fff59d', currentBg: '#ffd54f', currentFg: '#241d00', flash: '#ffb300' }))
  const HIGHLIGHT_VARS = {
    matchBg: '--dcs-find-match-bg',
    currentBg: '--dcs-find-current-bg',
    currentFg: '--dcs-find-current-fg',
    flash: '--dcs-jump-flash',
  };
  ctx.effect(() => {
    let overrides = null;
    try {
      const raw = window.localStorage ? window.localStorage.getItem('dsh-conversation-search.highlight') : null;
      overrides = raw ? JSON.parse(raw) : null;
    } catch (error) {
      overrides = null;
    }
    const root = document.documentElement;
    const applied = [];
    if (overrides && typeof overrides === 'object') {
      for (const [key, variable] of Object.entries(HIGHLIGHT_VARS)) {
        const value = overrides[key];
        if (typeof value !== 'string' || value.trim() === '') continue;
        root.style.setProperty(variable, value.trim());
        applied.push(variable);
      }
    }
    return () => {
      for (const variable of applied) root.style.removeProperty(variable);
    };
  }, 'conversation-search: highlight overrides');

  // Keep both part controllers on the runtime namespace: debugging aids and the
  // handles the browser-side smoke test and manual probes use.
  DCS.panelApi = DCS.startSearchPanel(ctx);
  DCS.findBarApi = DCS.startFindBar(ctx);

  DCS.log.info('client mounted');
}

    return { inject, apply };
  },
});
