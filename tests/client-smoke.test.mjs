/**
 * Client bundle smoke test.
 *
 * The browser half only exists as one generated bundle executed by the Web
 * Client module loader, so this test reproduces just enough of that
 * environment (module-loader capture, React, DOM, Client services) to prove:
 *
 * - the bundle parses and registers exactly one factory under the package id;
 * - `apply(ctx)` runs end to end without touching missing APIs;
 * - every slot registration the two UI parts own is installed with the
 *   documented options (sidebar row, main page, frame overlay);
 * - the published cross-part handlers exist after apply;
 * - both locale dictionaries carry the same keys and the stylesheet is
 *   installed once;
 * - disposing every effect leaves no handler behind.
 *
 * It does not render React components; visual verification belongs to the
 * live GUI.
 *
 * Run with: node --test tests/client-smoke.test.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const bundlePath = join(root, 'client.js')
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

/* ------------------------------- fake DOM -------------------------------- */

function createElement(tagName) {
  const element = {
    tagName: String(tagName).toUpperCase(),
    nodeType: 1,
    style: {},
    dataset: {},
    childNodes: [],
    children: [],
    dispatchedEvents: [],
    attributes: {},
    isConnected: true,
    classList: {
      set: new Set(),
      add(...names) {
        for (const name of names) this.set.add(name)
      },
      remove(...names) {
        for (const name of names) this.set.delete(name)
      },
      contains(name) {
        return this.set.has(name)
      },
    },
    textContent: '',
    parentElement: null,
    appendChild(child) {
      this.childNodes.push(child)
      this.children.push(child)
      child.parentElement = this
      return child
    },
    append(...nodes) {
      for (const node of nodes) this.appendChild(node)
    },
    remove() {
      this.isConnected = false
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value)
    },
    getAttribute(name) {
      return this.attributes[name] ?? null
    },
    removeAttribute(name) {
      delete this.attributes[name]
    },
    hasAttribute(name) {
      return Object.hasOwn(this.attributes, name)
    },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent(event) {
      this.dispatchedEvents.push(event)
      return true
    },
    querySelector() {
      return null
    },
    querySelectorAll() {
      return []
    },
    closest() {
      return null
    },
    getBoundingClientRect() {
      return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }
    },
    getClientRects() {
      return []
    },
    focus() {},
    scrollTo() {},
    get offsetHeight() {
      return 0
    },
    get offsetWidth() {
      return 0
    },
    get clientHeight() {
      return 0
    },
    get scrollTop() {
      return 0
    },
    set scrollTop(_value) {},
  }
  return element
}

function createFakeDom() {
  const head = createElement('head')
  const body = createElement('body')
  const documentElement = createElement('html')
  const listeners = new Map()
  const document = {
    head,
    body,
    documentElement,
    scrollingElement: documentElement,
    title: 'test',
    activeElement: null,
    createElement,
    createTextNode: (text) => ({ nodeType: 3, nodeValue: String(text), parentElement: null }),
    createTreeWalker() {
      return { nextNode: () => null }
    },
    querySelector() {
      return null
    },
    querySelectorAll() {
      return []
    },
    addEventListener(type, handler) {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(handler)
    },
    removeEventListener(type, handler) {
      listeners.get(type)?.delete(handler)
    },
    getElementById() {
      return null
    },
  }
  return { document, head, body, documentElement, listeners }
}

/* ------------------------------ fake React ------------------------------- */

function createFakeReact() {
  const noopHook = (value) => (typeof value === 'function' ? value() : value)
  return {
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children }
    },
    Fragment: Symbol('Fragment'),
    useState: (initial) => [noopHook(initial), () => {}],
    useReducer: (reducer, initial) => [noopHook(initial), () => {}],
    useEffect() {},
    useLayoutEffect() {},
    useInsertionEffect() {},
    useMemo: (factory) => factory(),
    useCallback: (callback) => callback,
    useRef: (initial) => ({ current: initial ?? null }),
    useContext: (context) => context,
    useId: () => 'test-id',
    useSyncExternalStore: (subscribe, getSnapshot) => getSnapshot(),
    useTransition: () => [false, (fn) => fn()],
    useDeferredValue: (value) => value,
    memo: (component) => component,
    forwardRef: (render) => render,
    startTransition: (fn) => fn(),
    children: { toArray: (value) => [value] },
  }
}

/* ------------------------------ fake client ------------------------------ */

function createFakeContext() {
  /** @type {{name: string, options: any, component: any}[]} */
  const registrations = []
  /** @type {string[]} */
  const injectedSlotKeys = []
  /** @type {Map<string, Map<string, Record<string, string>>>} */
  const dictionaries = new Map()
  const disposers = []
  const panelInfo = {
    getSnapshot: () => ({ activePanelId: null }),
    subscribe: () => () => {},
  }
  const sessionsList = {
    getSnapshot: () => ({ phase: 'ready', ids: [], byId: {} }),
    subscribe: () => () => {},
  }
  const slots = {
    inject(key, callback) {
      injectedSlotKeys.push(key)
      const dispose = callback()
      const cleanup = typeof dispose === 'function' ? dispose : () => {}
      disposers.push(cleanup)
      return cleanup
    },
    register(options, component) {
      registrations.push({ options, component })
      return () => {}
    },
    entriesOfSlot: () => [],
    entries: () => [],
    subscribe: () => () => {},
    declare: () => () => {},
  }
  const locale = {
    register(namespace, dicts) {
      dictionaries.set(namespace, dicts)
      return () => dictionaries.delete(namespace)
    },
    bind(namespace) {
      return (key, params) => {
        const dicts = dictionaries.get(namespace)
        const template = dicts?.zh?.[key] ?? key
        if (!params) return template
        return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
      }
    },
    subscribe: () => () => {},
    getSnapshot: () => ({ active: 'zh' }),
    getLocale: () => ({ active: 'zh' }),
    setLocale() {},
  }
  const ctx = {
    slots,
    locale,
    layout: {
      selectPanel() {},
      panelInfo,
      beginNavigation: () => new AbortController().signal,
      toggleSidebar() {},
    },
    sessions: {
      list: sessionsList,
      binding: () => undefined,
      scope: () => undefined,
      retainInfo: () => ({ getSnapshot: () => ({ referenceCount: 0 }), subscribe: () => () => {} }),
      retain() {
        throw new Error('client-smoke: retain is not used during apply')
      },
      search: async () => ({ ok: true, value: { items: [], hasMore: false } }),
      fork: async () => 'fork',
    },
    uiWorkspace: {
      openSession() {},
      startSession() {},
      archiveSession: async () => {},
      unarchiveSession: async () => {},
    },
    effect(callback) {
      const dispose = callback()
      const cleanup = typeof dispose === 'function' ? dispose : () => {}
      disposers.push(cleanup)
      return cleanup
    },
    on() {
      return () => {}
    },
    get() {
      return undefined
    },
    reflect: { provide: () => () => {} },
    interval() {
      return () => {}
    },
    timeout() {
      return () => {}
    },
    debounce: (fn) => fn,
    throttle: (fn) => fn,
    logger: { info() {}, warn() {}, error() {}, debug() {} },
  }
  return {
    ctx,
    registrations,
    injectedSlotKeys,
    dictionaries,
    disposeAll() {
      for (const dispose of disposers.splice(0)) dispose()
    },
    registrationDisposers: disposers,
  }
}

/* -------------------------------- harness -------------------------------- */

/**
 * Execute client.js in a vm with a test-only tail that exposes the bundle's
 * internal DCS namespace, mirroring what the loader factory holds.
 */
function loadBundle({ fastJump = false } = {}) {
  let source = readFileSync(bundlePath, 'utf8')
  if (fastJump) {
    source = source.replace('const FIND_TICK_MS = 350;', 'const FIND_TICK_MS = 5;')
      .replace('const FIND_LAND_TIMEOUT_MS = 12000;', 'const FIND_LAND_TIMEOUT_MS = 1000;')
      .replace('const FIND_STICK_MS = 900;', 'const FIND_STICK_MS = 15;')
      .replace('const FIND_SEEK_PLAN_BUDGET_MS = 2000;', 'const FIND_SEEK_PLAN_BUDGET_MS = 400;')
  }
  const instrumented = source.replace(
    'return { inject, apply };',
    'return { inject, apply, DCS, dcsReadHistoryWindow, dcsCreateHistoryPager, dcsLoadJumpHistory };',
  )
  if (instrumented === source) {
    throw new Error('client-smoke: could not instrument the bundle footer; did build-client change?')
  }

  let captured = null
  const dom = createFakeDom()
  const windowListeners = new Map()
  const mutationListeners = new Set()
  const window = {
    CustomEvent,
    __ModuleLoader__: {
      load(definition) {
        captured = definition
      },
    },
    document: dom.document,
    innerWidth: 1440,
    innerHeight: 900,
    scrollY: 0,
    addEventListener(type, handler) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set())
      windowListeners.get(type).add(handler)
    },
    removeEventListener(type, handler) {
      windowListeners.get(type)?.delete(handler)
    },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: (callback) => setTimeout(callback, 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
    scrollTo() {},
    getComputedStyle: (node) => ({ overflowY: node?.style?.overflowY ?? 'visible' }),
  }
  const highlights = new Map()
  class Highlight {
    constructor(...ranges) {
      this.ranges = ranges
    }
  }
  const sandbox = {
    window,
    document: dom.document,
    console: {
      debug() {},
      info() {},
      warn() {},
      error(...args) {
        throw new Error('client-smoke: unexpected console.error: ' + args.map(String).join(' '))
      },
    },
    CSS: {
      highlights: {
        set(name, highlight) {
          highlights.set(name, highlight)
        },
        get(name) {
          return highlights.get(name)
        },
        delete(name) {
          return highlights.delete(name)
        },
        has(name) {
          return highlights.has(name)
        },
      },
    },
    Highlight,
    Node: { TEXT_NODE: 3, ELEMENT_NODE: 1 },
    NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2 },
    MutationObserver: class {
      constructor(callback) { this.callback = callback }
      observe() { mutationListeners.add(this.callback) }
      disconnect() { mutationListeners.delete(this.callback) }
      takeRecords() {
        return []
      }
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    AbortController,
    AbortSignal,
    Event,
    Intl,
    URL,
    URLSearchParams,
    DOMException,
    CustomEvent,
    performance,
    queueMicrotask,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
    fetch: async () => {
      throw new Error('client-smoke: unexpected fetch during apply')
    },
    matchMedia: window.matchMedia,
    getComputedStyle: window.getComputedStyle,
    navigator: { language: 'zh-CN' },
    location: { href: 'http://localhost:62504/' },
    globalThis: null,
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(instrumented, sandbox, { filename: 'client.js' })
  return { definition: captured, sandbox, dom, windowListeners, highlights, mutate: (records) => mutationListeners.forEach((notify) => notify(records)) }
}

function makeRequire() {
  const react = createFakeReact()
  return (id) => {
    if (id === 'react') return react
    if (id === 'react/jsx-runtime') return { jsx: react.createElement, jsxs: react.createElement, Fragment: react.Fragment }
    throw new Error('client-smoke: unexpected module request "' + id + '"')
  }
}

/* --------------------------------- tests --------------------------------- */

test('bundle registers one factory under the package id and exports apply', () => {
  const { definition } = loadBundle()
  assert.ok(definition, 'window.__ModuleLoader__.load was not called')
  assert.equal(definition.id, manifest.name)
  const exports = definition.factory(makeRequire())
  assert.equal(typeof exports.apply, 'function')
  assert.ok(Array.isArray(exports.inject))
  for (const service of ['slots', 'locale', 'layout', 'sessions', 'uiWorkspace', 'uiConversation']) {
    assert.ok(exports.inject.includes(service), `apply injects ${service}`)
  }
})

test('apply mounts the sidebar row, the main page and the frame overlay', () => {
  const { definition } = loadBundle()
  const exports = definition.factory(makeRequire())
  const fake = createFakeContext()
  exports.apply(fake.ctx)

  const names = fake.registrations.map((entry) => entry.options.name)
  assert.ok(names.includes('sidebar.panellist'), 'sidebar row registered')
  assert.ok(names.includes('main'), 'main page registered')
  assert.ok(names.includes('shell.overlay'), 'find bar overlay registered')

  const row = fake.registrations.find((entry) => entry.options.name === 'sidebar.panellist')
  assert.equal(row.options.id, 'conversation-search')
  assert.equal(row.options.locale, 'conversation-search')
  assert.equal(typeof row.options.order, 'number')
  assert.equal(typeof row.options.label, 'function')
  assert.equal(typeof row.options.label(), 'string')

  const page = fake.registrations.find((entry) => entry.options.name === 'main')
  assert.equal(page.options.key, 'conversation-search')
  assert.equal(page.options.locale, 'conversation-search')

  const overlay = fake.registrations.find((entry) => entry.options.name === 'shell.overlay')
  assert.equal(overlay.options.locale, 'conversation-search')

  for (const entry of fake.registrations) {
    assert.equal(typeof entry.component, 'function', `${entry.options.name} has a component`)
  }
})

test('panel searches selected Hosts, keeps partial results and jumps by virtual session ID', async () => {
  const { definition, sandbox } = loadBundle()
  const { apply, DCS } = definition.factory(makeRequire())
  const fake = createFakeContext()
  apply(fake.ctx)
  const requests = []
  const hosts = [{ id: 'aabbccdd', name: 'cdev-a', online: true }, { id: '11223344', name: 'cdev-x', online: false }]
  let resolveSlow
  sandbox.fetch = async (url, init) => {
    if (url.endsWith('/status')) return Response.json({ ok: true, ready: true })
    if (url.endsWith('/search?q=needle&caseSensitive=false&wholeWord=false&limit=20&kinds=user%2Cassistant')) {
      requests.push('local')
      return Response.json({ ok: true, results: [] })
    }
    assert.equal(url, '_dsh/zen-remote/client/conversation-search')
    if (!init.method) return Response.json({ ok: true, hosts })
    const body = JSON.parse(init.body)
    requests.push(body.hostId)
    assert.equal(body.operation, 'search')
    assert.equal(body.query, 'needle')
    assert.deepEqual(body.options.kinds, ['user', 'assistant'])
    if (body.hostId === '11223344') return new Promise(resolve => { resolveSlow = resolve })
    return Response.json({ ok: true, value: { results: [{ sessionId: 'zr~aabbccdd~same-id', hits: [{ seq: 32, time: 1 }] }] } })
  }
  const panel = DCS.panelApi
  try {
    panel.attach()
    await waitForFind(() => panel.getSnapshot().hosts.length === 2)
    assert.equal(panel.getSnapshot().localSelected, true)
    panel.setHostScope(false, ['aabbccdd'])
    panel.setQuery('needle')
    panel.searchNow()
    await waitForFind(() => panel.getSnapshot().phase === 'results')
    assert.deepEqual(requests, ['aabbccdd'])
    panel.setHostScope(false, null)
    await waitForFind(() => panel.getSnapshot().phase === 'results' && !!resolveSlow)
    assert.deepEqual(requests, ['aabbccdd', 'aabbccdd', '11223344'])
    assert.equal(panel.getSnapshot().response.results[0].hostName, 'cdev-a')
    assert.equal(panel.getSnapshot().pendingHosts[0], 'cdev-x')
    resolveSlow(Response.json({ ok: false, error: { code: 'remote-offline' } }, { status: 503 }))
    await waitForFind(() => panel.getSnapshot().failedHosts.length === 1)
    let jump
    DCS.handlers.jumpToHit = (payload) => { jump = payload }
    const result = panel.getSnapshot().response.results[0]
    panel.jumpToHit(result, result.hits[0])
    assert.equal(jump.hostId, 'aabbccdd')
    assert.equal(jump.sessionId, 'zr~aabbccdd~same-id')
    assert.equal(jump.seq, 32)
  } finally {
    panel.detach()
  }
})

test('apply publishes the cross-part handlers the panel and jump engine share', () => {
  const { definition } = loadBundle()
  const exports = definition.factory(makeRequire())
  const fake = createFakeContext()
  exports.apply(fake.ctx)
  const { DCS } = exports
  assert.equal(typeof DCS.handlers.jumpToHit, 'function', 'jumpToHit published')
  assert.equal(typeof DCS.handlers.openFindBar, 'function', 'openFindBar published')
  assert.equal(typeof DCS.handlers.toast, 'function', 'toast published')

  // dispose everything the plugin registered and confirm the handlers go away
  fake.disposeAll()
  assert.equal(DCS.handlers.jumpToHit, undefined)
  assert.equal(DCS.handlers.openFindBar, undefined)
})

test('both locale dictionaries are registered with the same key set', () => {
  const { definition } = loadBundle()
  const exports = definition.factory(makeRequire())
  const fake = createFakeContext()
  exports.apply(fake.ctx)
  const dicts = fake.dictionaries.get('conversation-search')
  assert.ok(dicts, 'locale namespace registered')
  assert.ok(dicts.zh && dicts.en, 'zh and en dictionaries registered')
  const zhKeys = new Set(Object.keys(dicts.zh))
  const enKeys = new Set(Object.keys(dicts.en))
  const missingInEn = [...zhKeys].filter((key) => !enKeys.has(key))
  const missingInZh = [...enKeys].filter((key) => !zhKeys.has(key))
  assert.deepEqual(missingInEn, [], 'en carries every zh key')
  assert.deepEqual(missingInZh, [], 'zh carries every en key')
  for (const key of ['panel.title', 'panel.placeholder', 'find.placeholder', 'find.notFound']) {
    assert.ok(zhKeys.has(key), `dictionary has ${key}`)
  }
})

test('the stylesheet is injected once and carries highlight rules', () => {
  const { definition, dom } = loadBundle()
  const exports = definition.factory(makeRequire())
  const fake = createFakeContext()
  exports.apply(fake.ctx)
  const styleTags = dom.head.childNodes.filter((node) => node.tagName === 'STYLE')
  assert.equal(styleTags.length, 1, 'exactly one style tag')
  const css = styleTags[0].textContent
  assert.match(css, /::highlight\(dcs-find-match\)/)
  assert.match(css, /::highlight\(dcs-find-current\)/)
  assert.match(css, /\.dcs-findbar\b/)
  assert.match(css, /\.dcs-panel\b/)
  // The highlighter palette is deliberately fixed (marker yellow, never the
  // theme's link blue) and documented for overrides; every other colour must
  // come from a theme token.
  assert.match(css, /--dcs-find-match-bg:/)
  assert.match(css, /--dcs-find-current-bg:/)
  assert.match(css, /--dcs-jump-flash:/)
  const cssWithoutPalette = css
    .replace(/:root \{[^}]*\}/g, '')
    .replace(/::highlight\([^)]*\)[^}]*\}/g, '')
  assert.doesNotMatch(cssWithoutPalette, /(?<!var\()#[0-9a-fA-F]{3,8}(?!\))/)
})

test('apply is idempotent per context and leaves no listeners after dispose', () => {
  const { definition, windowListeners } = loadBundle()
  const exports = definition.factory(makeRequire())
  const fake = createFakeContext()
  exports.apply(fake.ctx)
  fake.disposeAll()
  for (const [type, handlers] of windowListeners) {
    assert.equal(handlers.size, 0, `window listener "${type}" removed on dispose`)
  }
})

function historyFixture(options) {
  const { definition, dom, highlights, windowListeners, mutate, sandbox } = loadBundle(options)
  if (options?.clock) sandbox.performance = { now: options.clock }
  const client = definition.factory(makeRequire())
  const fake = createFakeContext()
  const { ctx } = fake
  function observable(value) {
    const listeners = new Set()
    return {
      getSnapshot: () => value,
      subscribe(listener) {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
      publish(next) {
        value = next
        for (const listener of [...listeners]) listener()
      },
    }
  }
  const durable = (seq) => ({ type: 'event', event: { seq } })
  const transient = { type: 'transient', event: { seq: 80 } }
  const messages = [transient, durable(100), durable(150)]
  const groups = []
  const byKey = new Map()
  const chat = {
    order: [],
    locations: { getTurn: () => chat.order },
    nodes: { get: (key) => byKey.get(key), values: () => [...byKey.values()] },
  }
  const setNode = (key, anchorSeq, text, extra = {}) => {
    if (!byKey.has(key)) chat.order = [...chat.order, key]
    byKey.set(key, { key, anchorSeq, text, data: { text }, location: { turn: { turn: anchorSeq < 100 ? 1 : anchorSeq < 140 ? 2 : 3 } }, ...extra })
  }
  const views = { get: () => chat, grouped: () => ({ entries: groups }) }
  const sessionState = observable({
    openState: 'open', historyAvailability: 'confirmed', historyEpoch: 1,
    hasMore: true, historyLoadStatus: 'idle', loadingOlder: false,
  })
  const state = (patch) => sessionState.publish({ ...sessionState.getSnapshot(), ...patch })
  const eventSource = observable({ revision: 1, hasMore: true, entries: messages, change: { kind: 'replace', entries: messages } })
  const conversation = observable({ history: { firstSeq: 100, reconciliation: 1 }, views })
  const session = { ...sessionState }
  for (const property of ['baseSeq', 'hasMore', 'loadingOlder']) {
    Object.defineProperty(session, property, { get: () => assert.fail(`read private Session.${property}`) })
  }
  const binding = { sessionId: 's', session, eventSource }
  const list = observable({ byId: { s: { id: 's', retainedBy: { mainView: 1 } } } })
  ctx.sessions.binding = (id) => id === 's' ? binding : undefined
  ctx.sessions.list = list
  ctx.uiConversation = { binding(owner) {
    assert.equal(owner, binding)
    return { snapshot: conversation }
  } }
  const assemble = (firstSeq, reconciliation = conversation.getSnapshot().history.reconciliation) => {
    conversation.publish({ history: { ...conversation.getSnapshot().history, firstSeq, reconciliation }, views })
  }
  function replaceWindow(firstSeq, reconciliation) {
    const entries = [durable(firstSeq), durable(150)]
    eventSource.publish({
      revision: eventSource.getSnapshot().revision + 1, entries, hasMore: true,
      change: { kind: 'replace', entries },
    })
    assemble(firstSeq, reconciliation)
  }
  function publishPage(seq, hasMore = true, { assembled = true, settled = true } = {}) {
    const previous = eventSource.getSnapshot()
    const entries = seq === null ? [] : [durable(seq)]
    eventSource.publish({
      revision: previous.revision + 1, hasMore, entries: [...entries, ...previous.entries],
      change: { kind: 'prepend', entries },
    })
    if (assembled && seq !== null) assemble(seq)
    state({ hasMore, ...(settled ? { historyLoadStatus: 'idle', loadingOlder: false } : {}) })
  }
  const makeSearch = (pager) => (checkPage, args) => pager.searchEarlier({
    sessionId: 's', scope: 'query', beyondWindow: true, checkPage, ...args,
  })
  return { client, fake, ctx, dom, highlights, windowListeners, mutate, session, state, assemble, publishPage, list, makeSearch, chat, groups, setNode, replaceWindow }
}

const nextTurn = () => new Promise((resolve) => setImmediate(resolve))

test('an inherited fold blocks older history reads without blocking the visible suffix', async () => {
  const { client, ctx, session, makeSearch } = historyFixture()
  const { snapshot } = ctx.uiConversation.binding(ctx.sessions.binding('s'))
  const initial = snapshot.getSnapshot()
  snapshot.publish({ ...initial, history: { ...initial.history, firstSeq: 120 }, inheritedHistoryFolded: true })
  session.loadOlder = session.loadThrough = () => assert.fail('must not open folded history')
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  const jump = seq => client.dcsLoadJumpHistory(ctx, 's', seq, { signal: new AbortController().signal, timeoutMs: 40 })
  assert.equal((await search(() => assert.fail('no page to inspect'))).status, 'inherited-folded')
  assert.equal((await jump(50)).status, 'inherited-folded')
  assert.equal((await jump(110)).status, 'inherited-folded')
  assert.equal((await jump(125)).status, 'covered')
  snapshot.publish(initial)
  assert.equal((await jump(110)).status, 'covered')
})

test('folding inherited history during a page check discards the pending match', async () => {
  const { client, ctx, session, publishPage, makeSearch } = historyFixture()
  const { snapshot } = ctx.uiConversation.binding(ctx.sessions.binding('s'))
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  session.loadOlder = () => publishPage(50)
  const result = await search(() => {
    snapshot.publish({ ...snapshot.getSnapshot(), inheritedHistoryFolded: true })
    return { status: 'match', match: 'hidden' }
  })
  assert.equal(result.status, 'inherited-folded')
  assert.equal(result.match, undefined)
})

test('earlier search checks assembled pages in order and stops at the first rendered hit', async () => {
  const { client, ctx, session, publishPage, assemble, chat, groups, makeSearch } = historyFixture()
  const pager = client.dcsCreateHistoryPager(ctx)
  const search = makeSearch(pager)
  const requested = []
  const checked = []
  const pendingRender = Promise.withResolvers()
  session.loadOlder = (...args) => {
    assert.equal(args.length, 0)
    requested.push(requested.length ? 40 : 70)
    const seq = requested.at(-1)
    publishPage(seq, true, { assembled: seq !== 70 })
  }
  const checkPage = ({ before, after, range }) => {
    assert.equal(after.chat.order, chat.order)
    assert.equal(range.firstSeq, after.eventFirstSeq)
    assert.equal(range.beforeSeq, before.eventFirstSeq)
    assert.equal(after.groupEntries, groups)
    assert.equal(after.eventFirstSeq, after.firstSeq)
    checked.push([before.firstSeq, after.firstSeq])
    return after.firstSeq === 70 ? pendingRender.promise : { status: 'match', match: 'old message' }
  }
  assert.equal((await search(checkPage, { beyondWindow: false })).status, 'within-window')
  const run = search(checkPage)
  assert.equal(search(checkPage), run)
  await nextTurn()
  assert.deepEqual(requested, [70])
  assert.deepEqual(checked, [])
  assemble(70)
  await nextTurn()
  assert.deepEqual(requested, [70])
  assert.deepEqual(checked, [[100, 70]])
  pendingRender.resolve({ status: 'empty' })
  const result = await run
  assert.equal(result.status, 'match')
  assert.equal(result.match, 'old message')
  assert.equal(result.pages, 2)
  assert.deepEqual(requested, [70, 40])
  assert.deepEqual(checked, [[100, 70], [70, 40]])
})

test('earlier search leaves host loading and pendingConsumption to the host', async () => {
  const { client, ctx, session, state, publishPage, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  session.loadOlder = () => assert.fail('plugin requested a host-owned page')
  session.consumeOlder = () => assert.fail('plugin consumed a host-owned page')
  state({ historyLoadStatus: 'loading', loadingOlder: true })
  const run = search(({ after }) => ({ status: 'match', match: after.firstSeq }))
  await nextTurn()
  state({ historyLoadStatus: 'pendingConsumption', loadingOlder: false })
  await nextTurn()
  publishPage(70)
  const result = await run
  assert.equal(result.status, 'match')
  assert.equal(result.match, 70)
  assert.equal(result.pages, 1)
})

test('earlier search retries an unconfirmed page before requesting more history', async () => {
  const { client, ctx, session, publishPage, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  let requests = 0
  session.loadOlder = () => publishPage((4 - ++requests) * 20)
  const first = await search(() => ({ status: 'unconfirmed' }))
  assert.equal(first.status, 'continue')
  assert.equal(first.reason, 'unconfirmed')
  const checked = []
  const result = await search(({ after }) => {
    checked.push([after.firstSeq, requests])
    return after.firstSeq === 60 ? { status: 'checked' } : { status: 'match', match: 'older' }
  })
  assert.equal(result.status, 'match')
  assert.deepEqual(checked, [[60, 1], [40, 2]])
})

test('earlier search respects a page limit and an in-flight request may cross the time budget', async () => {
  const { client, ctx, session, publishPage, makeSearch } = historyFixture()
  let requests = 0
  let time = 0
  const search = makeSearch(client.dcsCreateHistoryPager(ctx, { now: () => time, budgetMs: 50 }))
  session.loadOlder = () => publishPage(100 - 10 * ++requests)
  const empty = () => ({ status: 'empty' })
  const limit = await search(empty)
  assert.equal(limit.status, 'continue')
  assert.equal(limit.reason, 'budget')
  assert.equal(limit.pages, 3)
  assert.equal(requests, 3)

  session.loadOlder = () => {
    publishPage(100 - 10 * ++requests)
    time += 60
  }
  const deadline = await search(() => assert.fail('ran the render check after the deadline'))
  assert.equal(deadline.reason, 'unconfirmed')
  assert.equal(requests, 4)
  const retry = await search(({ after }) => ({ status: 'match', match: after.firstSeq }))
  assert.equal(retry.match, 60)
  assert.equal(requests, 4)
})

test('cancelled earlier search ignores the old completion and retries its page without another pull', async () => {
  const { client, ctx, session, state, publishPage, makeSearch } = historyFixture()
  const pager = client.dcsCreateHistoryPager(ctx)
  const search = makeSearch(pager)
  const pending = Promise.withResolvers()
  let requests = 0
  session.loadOlder = async () => {
    requests++
    state({ historyLoadStatus: 'loading', loadingOlder: true })
    await pending.promise
    publishPage(70)
  }
  const old = search(() => assert.fail('cancelled operation consumed a result'))
  await nextTurn()
  pager.cancel()
  assert.equal((await old).status, 'cancelled')
  const retry = search(({ after }) => ({ status: 'match', match: after.firstSeq }))
  await nextTurn()
  assert.equal(requests, 1)
  pending.resolve()
  const outcome = await retry
  assert.equal(outcome.status, 'match')
  assert.equal(outcome.match, 70)
  assert.equal(requests, 1)
})

test('a historyEpoch change cancels the render check and discards its result', async () => {
  const { client, ctx, session, state, publishPage, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  const pending = Promise.withResolvers()
  let inspection
  session.loadOlder = () => publishPage(70)
  const result = search(({ signal }) => {
    inspection = signal
    return pending.promise
  })
  await nextTurn()
  assert.equal(inspection.aborted, false)
  state({ historyEpoch: 2 })
  assert.equal((await result).status, 'invalidated')
  assert.equal(inspection.aborted, true)
  pending.resolve({ status: 'match', match: 'old result' })
  session.loadOlder = () => publishPage(40, false)
  assert.equal((await search(({ after }) => ({ status: 'match', match: after.firstSeq }))).match, 40)
})

test('earlier search distinguishes cached, unavailable, failed, stalled and terminal empty history', async () => {
  const { client, ctx, session, state, publishPage, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  const checkPage = () => assert.fail('no earlier durable events to inspect')
  session.loadOlder = () => assert.fail('history is not pageable')
  state({ historyAvailability: 'cached' })
  assert.equal((await search(checkPage)).status, 'cached')
  state({ historyAvailability: 'unavailable' })
  assert.equal((await search(checkPage)).status, 'unavailable')
  state({ historyAvailability: 'confirmed' })
  session.loadOlder = () => {}
  assert.equal((await search(checkPage)).status, 'no-progress')
  session.loadOlder = () => state({ historyLoadStatus: 'error' })
  assert.equal((await search(checkPage)).status, 'error')
  const failure = new Error('transport failure')
  session.loadOlder = async () => { throw failure }
  assert.equal((await search(checkPage)).error, failure)
  session.loadOlder = () => publishPage(null, false)
  assert.equal((await search(checkPage)).status, 'exhausted')
})

test('indexed jump waits for deferred consumption and asks for the exact uncovered target', async () => {
  const { client, ctx, session, state, publishPage } = historyFixture()
  const calls = []
  session.loadThrough = (seq) => {
    calls.push(seq)
    publishPage(seq)
  }
  const jump = (seq) => client.dcsLoadJumpHistory(ctx, 's', seq, {
    signal: new AbortController().signal, timeoutMs: 1000,
  })
  assert.equal((await jump(105)).status, 'covered')
  state({ historyLoadStatus: 'pendingConsumption', loadingOlder: false })
  const run = jump(50)
  await nextTurn()
  assert.deepEqual(calls, [])
  publishPage(70)
  assert.equal((await run).status, 'covered')
  assert.deepEqual(calls, [50])
})

function renderTestRows(document) {
  const flow = document.createElement('div')
  const owner = document.createElement('div')
  const rect = { top: 80, left: 0, right: 300, bottom: 120, width: 300, height: 40 }
  const rows = []
  const toggles = []
  owner.setAttribute('data-conversation-session', 's')
  flow.closest = (selector) => selector === '[data-conversation-session]' ? owner : null
  flow.getBoundingClientRect = () => rect
  flow.querySelectorAll = (selector) => selector === '[aria-expanded="false"]' ? toggles : rows
  flow.contains = (row) => rows.includes(row)
  document.querySelectorAll = (selector) => selector.includes('[data-chat-flow]') ? [flow] : []
  document.createTreeWalker = (row, _kind, filter) => {
    const text = row.childNodes.filter((node) => filter.acceptNode(node) === 1)
    return { nextNode: () => text.shift() }
  }
  document.createRange = () => ({
    setStart(node, offset) { this.startContainer = node; this.startOffset = offset },
    setEnd() {},
    getClientRects: () => [rect],
    getBoundingClientRect: () => rect,
  })
  const append = (key, seq, text) => {
    const row = document.createElement('div')
    row.dataset.chatTurn = '3'
    row.dataset.chatAnchorKey = key
    row.dataset.chatFlowKind = 'assistant-step'
    row.dataset.chatNodeKey = key
    row.dataset.chatReadingSeq = String(seq)
    row.getClientRects = () => [rect]
    row.getBoundingClientRect = () => rect
    row.contains = () => false
    row.closest = (selector) => selector.includes('[data-chat-anchor-key]') ? row : null
    row.textContent = text
    row.childNodes.push({ nodeType: 3, nodeValue: text, parentElement: row })
    rows.unshift(row)
    return row
  }
  append.flow = flow
  append.toggles = toggles
  return append
}

test('find bar waits for an exact DOM row even after assembly covers the indexed target', async (t) => {
  const { fake, client, ctx, session, publishPage, dom, setNode } = historyFixture({ fastJump: true })
  const appendRow = renderTestRows(dom.document)
  appendRow('later', 100, 'Another searchable target in the same turn')
  setNode('later', 100)
  const calls = []
  const requested = Promise.withResolvers()
  session.loadOlder = () => assert.fail('find bar sent an implicit ordinary page request')
  session.loadThrough = (seq) => {
    calls.push(seq)
    assert.equal(seq, 50)
    setNode('target', 50)
    publishPage(seq)
    requested.resolve()
  }
  client.apply(ctx)
  t.after(() => fake.disposeAll())
  const findBar = client.DCS.findBarApi
  let finished = false
  const jump = findBar.jumpToHit({ sessionId: 's', seq: 50, turn: 3, kind: 'assistant',
    query: 'searchable target', snippet: 'A searchable target appears here' }).finally(() => { finished = true })
  await requested.promise
  await new Promise((resolve) => setTimeout(resolve, 60))
  assert.equal(finished, false)
  assert.equal(findBar.getState().status, 'jumping')
  appendRow('target', 50, 'A searchable target appears here')
  await jump
  const result = findBar.getState()
  assert.equal(result.status, 'landed')
  assert.equal(result.matches[result.currentIndex].row.dataset.chatAnchorKey, 'target')
  await new Promise((resolve) => setTimeout(resolve, 350))
  assert.deepEqual(calls, [50], 'jump finally must not top up history')
})

function markCommittedHistory(flow, sessionId, epoch) {
  flow.setAttribute('data-chat-history-session', sessionId)
  flow.setAttribute('data-chat-history-epoch', epoch)
  flow.dataset.chatHistorySession = sessionId
  flow.dataset.chatHistoryEpoch = String(epoch)
}

test('a find opened before history arrives recovers on the same committed Chat without reopening', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout'] })
  const { fake, client, ctx, state, dom, mutate } = historyFixture()
  const append = renderTestRows(dom.document)
  const row = append('answer', 100, 'History range')
  state({ historyAvailability: 'unavailable', openState: 'loading' })
  client.apply(ctx)
  t.after(() => fake.disposeAll())
  const bar = client.DCS.findBarApi
  bar.openFindBar('range')
  assert.equal(bar.getState().message, 'find.historyUnavailable')
  state({ historyAvailability: 'confirmed', openState: 'open' })
  t.mock.timers.tick(100)
  assert.equal(bar.getState().matches.length, 0)
  assert.equal(bar.getState().message, 'find.historyViewPending')
  markCommittedHistory(append.flow, 's', 1)
  mutate([{ type: 'attributes', target: append.flow, attributeName: 'data-chat-history-epoch' }])
  for (let tick = 0; tick < 30 && !bar.getState().matches.length; tick++) {
    t.mock.timers.tick(100)
    await nextTurn()
  }
  assert.equal(bar.getState().matches.length, 1)
  assert.equal(bar.getState().matches[0].row, row)
  assert.equal(bar.getState().message, '')
})

test('only a current authorized Chat commit restores matches after an in-place history change', (t) => {
  const { fake, client, ctx, state, dom, highlights } = historyFixture()
  const append = renderTestRows(dom.document)
  const row = append('same-key', 100, 'Old history')
  markCommittedHistory(append.flow, 's', 1)
  client.apply(ctx)
  t.after(() => fake.disposeAll())
  const bar = client.DCS.findBarApi
  bar.openFindBar('history')
  assert.equal(bar.getState().matches.length, 1)
  state({ historyEpoch: 2 })
  const assertBlocked = () => {
    bar.openFindBar('history')
    assert.equal(bar.getState().matches.length, 0)
    assert.equal(highlights.has('dcs-find-match'), false)
    assert.equal(highlights.has('dcs-find-current'), false)
  }
  assertBlocked()
  markCommittedHistory(append.flow, 'another-session', 2)
  assertBlocked()
  markCommittedHistory(append.flow, 's', '2-stale')
  assertBlocked()
  row.textContent = 'Fresh history'
  row.childNodes[0].nodeValue = row.textContent
  markCommittedHistory(append.flow, 's', 2)
  bar.openFindBar('Fresh history')
  assert.equal(bar.getState().matches.length, 1)
  assert.equal(bar.getState().matches[0].row, row)
  assert.equal(bar.getState().message, '')
})

for (const revoked of [{ removed: true }, { historyAvailability: 'unavailable' }]) {
  test(`a matching history marker cannot override ${Object.keys(revoked)[0]} revocation`, (t) => {
    const { fake, client, ctx, state, dom, highlights } = historyFixture()
    const append = renderTestRows(dom.document)
    append('answer', 100, 'Hidden history')
    markCommittedHistory(append.flow, 's', 1)
    client.apply(ctx)
    t.after(() => fake.disposeAll())
    const bar = client.DCS.findBarApi
    bar.openFindBar('history')
    assert.equal(bar.getState().matches.length, 1)
    state(revoked)
    bar.openFindBar('history')
    assert.equal(bar.getState().message, 'find.historyUnavailable')
    assert.equal(bar.getState().matches.length, 0)
    assert.equal(highlights.has('dcs-find-match'), false)
  })
}

test('a matching history marker requires the committed binding even on the first search', (t) => {
  const { fake, client, ctx, dom } = historyFixture()
  const append = renderTestRows(dom.document)
  const row = append('same-key', 100, 'Current history')
  markCommittedHistory(append.flow, 's', 1)
  const { snapshot } = ctx.uiConversation.binding(ctx.sessions.binding('s'))
  snapshot.publish({ ...snapshot.getSnapshot(), history: { ...snapshot.getSnapshot().history, historyEpoch: 1, bindingId: 'new' } })
  append.flow.setAttribute('data-chat-history-binding', 'old')
  append.flow.dataset.chatHistoryBinding = 'old'
  client.apply(ctx)
  t.after(() => fake.disposeAll())
  const bar = client.DCS.findBarApi
  bar.openFindBar('history')
  assert.equal(bar.getState().matches.length, 0)
  assert.equal(bar.getState().message, 'find.historyViewPending')
  append.flow.setAttribute('data-chat-history-binding', 'new')
  append.flow.dataset.chatHistoryBinding = 'new'
  bar.openFindBar('history')
  assert.equal(bar.getState().matches.length, 1)
  assert.equal(bar.getState().matches[0].row, row)
})

test('replacing a binding cannot authorize the old Chat with the same session and epoch', (t) => {
  const { fake, client, ctx, dom } = historyFixture()
  const append = renderTestRows(dom.document)
  append('same-key', 100, 'Old history')
  markCommittedHistory(append.flow, 's', 1)
  client.apply(ctx)
  t.after(() => fake.disposeAll())
  const bar = client.DCS.findBarApi
  bar.openFindBar('history')
  assert.equal(bar.getState().matches.length, 1)
  const binding = ctx.sessions.binding('s')
  const replacement = { ...binding, session: { ...binding.session } }
  ctx.sessions.binding = (id) => id === 's' ? replacement : undefined
  bar.openFindBar('history')
  assert.equal(bar.getState().matches.length, 0)
  assert.equal(bar.getState().message, 'find.historyViewPending')
})

test('cached epoch changes suppress stale highlights until the old Chat detaches', (t) => {
  const { fake, client, ctx, state, dom, highlights } = historyFixture()
  const appendRow = renderTestRows(dom.document)
  appendRow('same-key', 100, 'Old authorized text')
  state({ historyAvailability: 'cached' })
  client.apply(ctx)
  t.after(() => fake.disposeAll())
  const findBar = client.DCS.findBarApi
  findBar.openFindBar('authorized')
  assert.equal(findBar.getState().matches.length, 1)
  state({ historyEpoch: 2 })
  assert.equal(findBar.getState().message, 'find.historyViewPending')
  findBar.closeFindBar()
  findBar.openFindBar('authorized')
  assert.equal(findBar.getState().message, 'find.historyViewPending')
  assert.equal(findBar.getState().matches.length, 0)
  assert.equal(highlights.has('dcs-find-match'), false)
  assert.equal(highlights.has('dcs-find-current'), false)
  state({ historyAvailability: 'confirmed' })
  findBar.openFindBar('authorized')
  assert.equal(findBar.getState().matches.length, 0, 'a lifecycle transition cannot recommit the DOM')
  appendRow.flow.remove()
  const mount = renderTestRows(dom.document)
  const fresh = mount('same-key', 100, 'Fresh authorized text')
  findBar.openFindBar('authorized')
  assert.equal(findBar.getState().matches.length, 1)
  assert.equal(findBar.getState().matches[0].row, fresh)
  assert.equal(findBar.getState().message, '')
  state({ historyAvailability: 'unavailable', historyEpoch: 3 })
  assert.equal(findBar.getState().matches.length, 0)
  assert.equal(highlights.has('dcs-find-match'), false)
})

test('jump uses both durable bounds and ignores transient sequences', async () => {
  const { client, ctx, state, session } = historyFixture()
  session.loadThrough = () => assert.fail('a newer target must not pull older pages')
  const jump = (seq) => client.dcsLoadJumpHistory(ctx, 's', seq, {
    signal: new AbortController().signal, timeoutMs: 1000,
  })
  state({ historyAvailability: 'cached' })
  assert.equal((await jump(100)).status, 'covered')
  assert.equal((await jump(150)).status, 'covered')
  assert.equal((await jump(170)).status, 'cached')
  assert.equal((await jump(80)).status, 'cached')
  state({ historyAvailability: 'confirmed' })
  assert.equal((await jump(170)).status, 'ahead')
})

test('jump rechecks busy status and main view after progress callbacks, and bounds the in-flight wait', async () => {
  const { client, ctx, session, state, list, publishPage } = historyFixture()
  const request = Promise.withResolvers()
  let called = 0
  session.loadThrough = () => { called++; return request.promise }
  const jump = (onProgress, timeoutMs = 1000) => client.dcsLoadJumpHistory(ctx, 's', 50, {
    signal: new AbortController().signal, timeoutMs, onProgress,
  })
  const invalidated = await jump(() => list.publish({ byId: {} }))
  assert.equal(invalidated.status, 'invalidated')
  assert.equal(called, 0)
  list.publish({ byId: { s: { id: 's', retainedBy: { mainView: 1 } } } })
  let progress = 0
  const wait = jump(() => {
    if (progress++ === 0) state({ historyLoadStatus: 'pendingConsumption' })
  }, 80)
  await nextTurn()
  assert.equal(called, 0)
  publishPage(70)
  assert.equal((await wait).status, 'timeout')
  assert.equal(called, 1)
  request.resolve()
})

test('an in-flight page from an old epoch does not block a new generation', async () => {
  const { client, ctx, session, state, publishPage, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  const oldRequest = Promise.withResolvers()
  session.loadOlder = () => oldRequest.promise
  const old = search(() => assert.fail('stale page checked'))
  await nextTurn()
  state({ historyEpoch: 2 })
  assert.equal((await old).status, 'invalidated')
  session.loadOlder = () => publishPage(70)
  assert.equal((await search(() => ({ status: 'match', match: 'fresh' }))).match, 'fresh')
  oldRequest.resolve()
})

test('a replacement with an earlier cursor cannot be mistaken for a prepend', async () => {
  const { client, ctx, session, replaceWindow, publishPage, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  session.loadOlder = () => replaceWindow(70, 2)
  const replaced = await search(() => assert.fail('replacement was treated as a page'))
  assert.equal(replaced.reason, 'reconciled')
  session.loadOlder = () => publishPage(40)
  const next = await search(({ range }) => ({ status: 'match', match: range.beforeSeq }))
  assert.equal(next.match, 70)
})

test('a replacement while checking rejects the old match', async () => {
  const { client, ctx, session, replaceWindow, publishPage, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  const pending = Promise.withResolvers()
  session.loadOlder = () => publishPage(70)
  const run = search(() => pending.promise)
  await nextTurn()
  replaceWindow(40, 2)
  pending.resolve({ status: 'match', match: 'stale' })
  const outcome = await run
  assert.equal(outcome.reason, 'reconciled')
  assert.equal(outcome.match, undefined)
})

test('concurrent prepends and same-key Chat updates require a fresh page check', async () => {
  const { client, ctx, session, publishPage, setNode, makeSearch } = historyFixture()
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))
  const first = Promise.withResolvers()
  let firstPage
  session.loadOlder = () => {
    setNode('older', 70, 'previous text')
    publishPage(70)
  }
  const run = search(({ after }) => {
    firstPage = after
    return first.promise
  })
  await nextTurn()
  setNode('older', 70, 'updated text')
  assert.equal(firstPage.chat.nodes[0].text, 'previous text')
  first.resolve({ status: 'match', match: 'stale' })
  assert.equal((await run).reason, 'unconfirmed')

  session.loadOlder = () => assert.fail('unconfirmed range must be checked before pulling')
  const second = Promise.withResolvers()
  const retry = search(({ after }) => {
    assert.equal(after.chat.nodes[0].text, 'updated text')
    return second.promise
  })
  await nextTurn()
  publishPage(40)
  second.resolve({ status: 'match', match: 'superseded by host page' })
  assert.equal((await retry).reason, 'unconfirmed')
  const result = await search(({ range }) => ({ status: 'match', match: [range.firstSeq, range.beforeSeq] }))
  assert.deepEqual([...result.match], [40, 100])
})

for (const expands of [true, false]) {
  test(`exact folded reasoning ${expands ? 'expands to its own text' : 'falls back to its own preview'}`, async (t) => {
    const { fake, client, ctx, dom, session, setNode, highlights } = historyFixture({ fastJump: true })
    const mount = renderTestRows(dom.document)
    const preview = mount('preview', 110, 'A visible preview contains the repeated phrase')
    mount('other', 120, 'The repeated phrase appears in another message')
    const hidden = mount('reasoning', 110, 'An exact unique repeated phrase is hidden here')
    hidden.dataset.chatGroupPart = 'reasoning'
    hidden.dataset.chatNodeKey = 'preview'
    setNode('preview', 110)
    setNode('other', 120)
    const fold = dom.document.createElement('div')
    fold.setAttribute('hidden', 'until-found')
    hidden.closest = (selector) => selector.startsWith('[hidden') && fold.hasAttribute('hidden') ? fold : null
    const button = dom.document.createElement('button')
    button.setAttribute('aria-expanded', 'false')
    button.closest = (selector) => selector === '[data-chat-turn]' || selector === '[data-chat-anchor-key]' ? preview : null
    button.getClientRects = () => [{}]
    let clicks = 0
    button.click = () => {
      clicks++
      if (expands) fold.removeAttribute('hidden')
    }
    mount.toggles.push(button)
    session.loadThrough = () => assert.fail('folded target is already loaded')
    client.apply(ctx)
    t.after(() => fake.disposeAll())
    const bar = client.DCS.findBarApi
    await bar.jumpToHit({ sessionId: 's', seq: 110, turn: 3, kind: 'thinking',
      query: 'repeated phrase', snippet: 'An exact unique repeated phrase is hidden here', matchStart: 16, matchLength: 15 })
    const result = bar.getState()
    assert.equal(clicks, 1)
    assert.equal(result.status, 'landed')
    if (expands) {
      assert.equal(result.matches[result.currentIndex].row, hidden)
    } else {
      assert.equal(result.currentIndex, -1)
      assert.equal(result.message, 'find.expandedFallback')
      assert.equal(highlights.has('dcs-find-current'), false)
      assert.equal(preview.classList.contains('dcs-flash-row'), true)
    }
  })
}

function findBarControls(fixture, t) {
  const { client, fake, ctx, dom, windowListeners } = fixture
  client.apply(ctx)
  t.after(() => fake.disposeAll())
  const bar = client.DCS.findBarApi
  const overlay = fake.registrations.find((entry) => entry.options.name === 'shell.overlay').component
  const input = dom.document.createElement('input')
  function controls() {
    const controls = []
    function collect(node) {
      if (Array.isArray(node)) return node.forEach(collect)
      if (!node || typeof node !== 'object') return
      if (node.type === 'button' || node.type === 'input') controls.push(node)
      node.children?.forEach(collect)
    }
    collect(overlay({}))
    return controls
  }
  const typeQuery = (value) => {
    const field = controls().find((control) => control.type === 'input').props
    field.ref(input)
    input.value = value
    field.onChange({ target: input })
  }
  const key = (shiftKey) => {
    controls().find((control) => control.type === 'input').props.ref(input)
    for (const handler of windowListeners.get('keydown')) handler({ key: 'Enter', shiftKey, target: input, preventDefault() {} })
  }
  const button = (index) => controls().filter((control) => control.type === 'button')[index].props
  const click = (index) => {
    const control = button(index)
    assert.equal(control.disabled, false)
    control.onClick()
  }
  return { bar, key, typeQuery, previous: () => click(0), next: () => click(1), nextDisabled: () => button(1).disabled }
}

async function waitForFind(predicate, timeout = 3000) {
  const deadline = performance.now() + timeout
  while (!predicate()) {
    assert.ok(performance.now() < deadline, 'find state did not settle')
    await new Promise((resolve) => setTimeout(resolve, 5))
  }
}

// A virtual Chat publishes its entire authorized snapshot but mounts only the
// viewport. The tests decide when the requested row actually commits to the DOM.
function virtualChat(t) {
  const fixture = historyFixture({ fastJump: true })
  const { ctx, dom, chat, setNode, mutate, highlights } = fixture
  const append = renderTestRows(dom.document)
  const { flow } = append
  const { snapshot } = ctx.uiConversation.binding(ctx.sessions.binding('s'))
  const { history, views } = snapshot.getSnapshot()
  const groupSnapshots = new Map()
  let groups = []
  views.grouped = () => ({ entries: groups, groupSource: (key) => ({ getSnapshot: () => groupSnapshots.get(key) }) })
  snapshot.publish({ history: { ...history, bindingId: 'binding-s', historyEpoch: 1 }, views })
  markCommittedHistory(flow, 's', 1)
  Object.assign(flow.dataset, { chatFlow: '', chatVirtual: 'true', chatHistoryBinding: 'binding-s' })
  flow.setAttribute('data-chat-flow', '')
  flow.setAttribute('data-chat-virtual', 'true')
  flow.setAttribute('data-chat-history-binding', 'binding-s')
  const requests = []
  flow.dispatchEvent = (event) => {
    if (event.type === 'dsh:chat-reveal') requests.push(event)
    return true
  }
  function add(key, seq, kind, data) {
    setNode(key, seq, undefined, { kind, data, readingSeq: seq, visibility: 'visible', target: 'chat' })
    chat.order = [...chat.order].sort((a, b) => chat.nodes.get(a).anchorSeq - chat.nodes.get(b).anchorSeq)
    const entries = []
    if (kind === 'tool-call' || (kind === 'assistant-step' && data.blocks.some((block) => block.kind === 'reasoning'))) {
      const groupPart = kind === 'assistant-step' ? 'reasoning' : undefined
      const groupKey = JSON.stringify(['process', key, groupPart])
      const members = [{ kind: 'node', key, groupPart }]
      groupSnapshots.set(groupKey, { key: groupKey, members, data: { closed: true, turn: chat.nodes.get(key).location.turn.turn } })
      entries.push({ kind: 'group', key: groupKey })
    }
    if (kind !== 'tool-call') entries.push(kind === 'assistant-step' ? { kind: 'node', key, groupPart: 'response' } : { kind: 'node', key })
    groups = seq < 100 ? [...entries, ...groups] : [...groups, ...entries]
  }
  const user = (key, seq, text) => add(key, seq, 'user', { kind: 'user', seq, content: [{ type: 'text', text }] })
  const answer = (key, seq, text, reasoning) => add(key, seq, 'assistant-step', {
    status: 'settled', blocks: [...(reasoning ? [{ kind: 'reasoning', text: reasoning }] : []), { kind: 'text', text }],
  })
  function mount(key, text, part) {
    const node = chat.nodes.get(key)
    const row = append(key, node.readingSeq, text)
    row.dataset.chatTurn = String(node.location.turn.turn)
    row.dataset.chatFlowKind = node.kind
    if (part) row.dataset.chatGroupPart = part
    if (part === 'reasoning') row.dataset.chatAnchorKey = JSON.stringify([key, part])
    mutate([{ type: 'childList', target: flow, addedNodes: [row], removedNodes: [] }])
    return row
  }
  function assertReveal(key, part) {
    const event = requests.at(-1)
    assert.ok(event, `expected dsh:chat-reveal for ${key}`)
    assert.equal(event.bubbles, true)
    const { sessionId, bindingId, historyEpoch } = event.detail
    assert.deepEqual([sessionId, bindingId, historyEpoch, event.detail.key], ['s', 'binding-s', 1, key])
    if (part) assert.equal(event.detail.groupPart, part)
  }
  const current = () => highlights.get('dcs-find-current')?.ranges[0]
  return { ...fixture, ...findBarControls(fixture, t), flow, add, user, answer, mount, requests, assertReveal, current }
}

function withHistoryRegion(t) {
  const fixture = virtualChat(t)
  const { dom: { document }, user, flow, chat, mutate } = fixture
  user('shared', 100, 'overlap needle')
  user('live', 120, 'live needle')
  const old = { ...chat.nodes.get('shared'), key: 'old', anchorSeq: 70, readingSeq: 70,
    data: { kind: 'user', seq: 70, content: [{ type: 'text', text: 'historic needle' }] } }
  const nodes = new Map([['old', old], ['shared', chat.nodes.get('shared')]])
  const snapshot = { sessionId: 's', bindingId: 'binding-s', historyEpoch: 1, chat: { order: [...nodes.keys()], nodes } }
  const append = renderTestRows(document)
  const region = append.flow
  markCommittedHistory(region, 's', 1)
  Object.assign(region.dataset, { chatHistoryRegion: '', chatVirtual: 'true', chatHistoryBinding: 'binding-s' })
  region.setAttribute('data-chat-history-region', '')
  region.setAttribute('data-chat-virtual', 'true')
  region.setAttribute('data-chat-history-binding', 'binding-s')
  region.getChatHistoryRegion = () => snapshot
  region.getClientRects = () => [region.getBoundingClientRect()]
  const regionRequests = []
  region.dispatchEvent = (event) => {
    if (event.type === 'dsh:chat-reveal') regionRequests.push(event)
    return true
  }
  const owner = flow.closest('[data-conversation-session]')
  const hidden = document.createElement('div')
  hidden.setAttribute('hidden', '')
  owner.append(region, hidden)
  hidden.appendChild(flow)
  hidden.previousElementSibling = region
  region.nextElementSibling = hidden
  const closest = flow.closest
  region.closest = (selector) => selector === '[data-chat-history-region]' ? region : closest(selector)
  flow.closest = (selector) => selector === '[hidden]' && hidden.hasAttribute('hidden') ? hidden : closest(selector)
  document.querySelectorAll = (selector) => {
    const elements = []
    if (selector.includes('[data-chat-history-region]') && region.isConnected) elements.push(region)
    if (selector.includes('[data-chat-flow]')) elements.push(flow)
    return elements
  }
  const mountRegion = (key) => {
    const node = nodes.get(key)
    const row = append(key, node.readingSeq, node.data.content[0].text)
    row.dataset.chatFlowKind = 'user'
    row.parentElement = region
    mutate([{ type: 'childList', target: region, addedNodes: [row], removedNodes: [] }])
    return row
  }
  function leaveRegion() {
    hidden.removeAttribute('hidden')
    hidden.previousElementSibling = null
    region.remove()
    mutate([{ type: 'childList', target: owner, addedNodes: [], removedNodes: [region] }])
  }
  return { ...fixture, region, snapshot, regionRequests, mountRegion, leaveRegion }
}

test('virtual history region precedes live results, owns overlapping keys and is forgotten on exit', async (t) => {
  const { bar, requests, regionRequests, mountRegion, leaveRegion, mount, current, next, assertReveal } = withHistoryRegion(t)
  bar.openFindBar('needle')
  await nextTurn()
  assert.equal(bar.getState().matches.length, 3, 'historic, overlap and live should each count once')
  assert.equal(requests.length, 0)
  const first = regionRequests[0]
  assert.ok(first?.bubbles)
  const { sessionId, bindingId, historyEpoch, key } = first.detail
  assert.deepEqual([sessionId, bindingId, historyEpoch, key], ['s', 'binding-s', 1, 'old'])
  const old = mountRegion('old')
  await waitForFind(() => current()?.startContainer.parentElement === old)
  next()
  await waitForFind(() => regionRequests.at(-1)?.detail.key === 'shared')
  assert.equal(requests.length, 0, 'shared key should stay in the visible region')
  const shared = mountRegion('shared')
  await waitForFind(() => current()?.startContainer.parentElement === shared)
  next()
  await waitForFind(() => requests.length > 0)
  assertReveal('live')
  leaveRegion()
  const live = mount('live', 'live needle')
  await waitForFind(() => current()?.startContainer.parentElement === live && bar.getState().matches.length === 2)
  assert.equal(bar.getState().currentIndex, 1)
})

test('virtual history region Previous skips a later live hit while paging past the selected sequence', async (t) => {
  const { bar, session, user, publishPage, previous, requests, regionRequests, mountRegion, current } = withHistoryRegion(t)
  let pulls = 0
  session.loadOlder = () => {
    pulls++
    if (pulls === 1) {
      user('later', 80, 'later needle')
      publishPage(80)
    } else if (pulls === 2) {
      user('earlier', 60, 'earlier needle')
      publishPage(60, false)
    } else assert.fail('paged past the earlier match')
  }
  bar.openFindBar('needle')
  await waitForFind(() => regionRequests.at(-1)?.detail.key === 'old')
  const selected = mountRegion('old') // seq 70
  await waitForFind(() => current()?.startContainer.parentElement === selected)
  previous()
  await waitForFind(() => requests.length || ['find.earlierReopen', 'find.earlierContinue'].includes(bar.getState().earlierStatus))
  assert.equal(pulls, 2, `expected both pages, got ${bar.getState().earlierStatus}`)
  assert.deepEqual(requests.map(({ detail }) => detail.key), ['earlier'], 'only seq 60 precedes the selected seq 70')
})

test('virtual history region handles a sidebar hit outside the live window without loading through it', async (t) => {
  const { session, bar, requests, regionRequests, mountRegion, current } = withHistoryRegion(t)
  const loads = []
  session.loadThrough = (seq) => { loads.push(seq) }
  const jump = bar.jumpToHit({ sessionId: 's', seq: 70, turn: 1, kind: 'user',
    query: 'needle', snippet: 'historic needle', matchStart: 9, matchLength: 6 })
  await waitForFind(() => loads.length || regionRequests.length || bar.getState().status !== 'jumping')
  assert.deepEqual(loads, [], 'the authorized region already covers seq 70')
  assert.equal(requests.length, 0, 'live flow must not receive this jump')
  assert.equal(regionRequests[0]?.detail.key, 'old')
  assert.equal(bar.getState().status, 'jumping')
  const target = mountRegion('old')
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(current()?.startContainer.parentElement, target)
  assert.equal(current().startOffset, 9)
  assert.deepEqual(loads, [])
  assert.equal(requests.length, 0)
})

test('virtual history region stops supplying matches when the getter loses authorization', async (t) => {
  const { bar, region, regionRequests, mountRegion, current } = withHistoryRegion(t)
  bar.openFindBar('historic')
  await nextTurn()
  assert.equal(regionRequests.at(-1)?.detail.key, 'old')
  region.getChatHistoryRegion = () => undefined
  mountRegion('old')
  bar.openFindBar('historic')
  await nextTurn()
  assert.equal(bar.getState().matches.length, 0)
  assert.equal(current(), undefined)
  assert.equal(regionRequests.length, 1)
})

test('find keys belong to the main chat, leaving side editors and embedded conversations alone', t => {
  const { bar, ctx, flow, dom, windowListeners } = virtualChat(t)
  const owner = flow.closest('[data-conversation-session]')
  const key = (target, name = 'f') => {
    const events = []
    for (const handler of windowListeners.get('keydown')) handler({
      key: name, metaKey: name === 'f', target,
      preventDefault() { events.push('prevent') }, stopPropagation() { events.push('stop') },
    })
    return events
  }
  const embedded = dom.document.createElement('div')
  embedded.setAttribute('data-conversation-session', 's')
  embedded.setAttribute('data-conversation-variant', 'embedded')
  const side = { closest: selector => selector === '[data-conversation-session]' ? embedded : null }
  const editor = dom.document.createElement('textarea')
  assert.deepEqual(key(editor), [])
  assert.deepEqual(key(side), [])
  ctx.layout.panelInfo.getSnapshot = () => ({ activePanelId: 'settings' })
  assert.deepEqual(key(dom.document.body), [])
  ctx.layout.panelInfo.getSnapshot = () => ({ activePanelId: null })
  assert.equal(bar.getState().open, false)
  owner.setAttribute('data-conversation-variant', 'main')
  assert.deepEqual(key(flow), ['prevent', 'stop'])
  assert.equal(bar.getState().open, true)
  assert.deepEqual(key(side, 'Escape'), [])
  assert.deepEqual(key(editor), [])
  assert.equal(bar.getState().open, true)
  assert.deepEqual(key(dom.document.body, 'Escape'), ['prevent', 'stop'])
  assert.equal(bar.getState().open, false)
})

test('a folded inherited prefix cannot supply detached hits or trigger a sidebar seek', async t => {
  const { bar, ctx, session, regionRequests, previous } = withHistoryRegion(t)
  const { snapshot } = ctx.uiConversation.binding(ctx.sessions.binding('s'))
  const before = snapshot.getSnapshot()
  snapshot.publish({ ...before, inheritedHistoryFolded: true })
  session.loadThrough = session.loadOlder = () => assert.fail('folded history must stay closed')
  bar.openFindBar('needle')
  await waitForFind(() => bar.getState().matches.length === 2)
  await bar.jumpToHit({ sessionId: 's', kind: 'user', seq: 70, query: 'needle', snippet: 'historic needle' })
  assert.equal(bar.getState().message, 'find.inheritedFolded')
  assert.equal(regionRequests.length, 0)
  bar.openFindBar('missing')
  previous()
  await waitForFind(() => bar.getState().earlierStatus === 'find.inheritedFolded')
  snapshot.publish(before)
  bar.openFindBar('needle')
  await waitForFind(() => bar.getState().matches.length === 3)
})

test('virtual question replies use only rendered headings and submitted answer values', async t => {
  const { bar, add } = virtualChat(t)
  add('reply', 110, 'question-reply', {
    callId: 'internal', text: 'raw needle',
    questions: [{ id: 'one', header: 'needle', question: 'needle' }, { id: 'two', header: 'needle', question: 'question' }],
    answers: [{ id: 'one', selected: ['needle'], custom: ' needle ' }, { id: 'absent', selected: ['needle'] }],
  })
  add('fallback', 120, 'question-reply', { questions: [], answers: [], text: 'fallback needle' })
  bar.openFindBar('needle')
  await waitForFind(() => bar.getState().matches.length === 5)
  assert.deepEqual(Array.from(bar.getState().matches, match => match.key), ['reply', 'reply', 'reply', 'reply', 'fallback'])
})

test('virtual Ctrl+F input can reveal its only offscreen match by Enter', async (t) => {
  const { bar, user, answer, mount, windowListeners, typeQuery, key, requests, assertReveal, current } = virtualChat(t)
  user('offscreen', 100, 'only needle')
  answer('tail', 120, 'visible text')
  mount('tail', 'visible text', 'response')
  for (const handler of windowListeners.get('keydown')) handler({ key: 'f', ctrlKey: true, preventDefault() {} })
  assert.equal(bar.getState().open, true)
  assert.equal(bar.getState().query, '')
  typeQuery('needle')
  await waitForFind(() => bar.getState().matches.length === 1)
  if (!requests.length) key(false)
  await nextTurn()
  assertReveal('offscreen')
  const target = mount('offscreen', 'only needle')
  await waitForFind(() => current()?.startContainer.parentElement === target)
  assert.equal(current().startOffset, 5)
  assert.equal(bar.getState().currentIndex, 0)
})

test('virtual Previous immediately after a sidebar landing loads the preceding page', async (t) => {
  const { bar, user, mount, previous, session, publishPage, requests, assertReveal, current } = virtualChat(t)
  user('target', 100, 'selected needle')
  const selected = mount('target', 'selected needle')
  let pulls = 0
  session.loadOlder = () => {
    pulls++
    user('older', 80, 'earlier needle')
    publishPage(80, false)
  }
  await bar.jumpToHit({ sessionId: 's', seq: 100, turn: 2, kind: 'user',
    query: 'needle', snippet: 'selected needle', matchStart: 9, matchLength: 6 })
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().currentIndex, 0)
  assert.equal(current()?.startContainer.parentElement, selected)
  assert.equal(pulls, 0)
  previous()
  await waitForFind(() => bar.getState().earlierStatus === 'find.earlierReopen'
    || requests.some(({ detail }) => detail.key === 'older'))
  assert.notEqual(bar.getState().earlierStatus, 'find.earlierReopen', 'landing should establish the checked window')
  assert.equal(pulls, 1)
  assertReveal('older')
  const older = mount('older', 'earlier needle')
  await waitForFind(() => current()?.startContainer.parentElement === older)
  assert.equal(bar.getState().matches.length, 2)
  assert.equal(bar.getState().currentIndex, 0)
  assert.equal(pulls, 1)
})

test('virtual find counts offscreen body occurrences once and navigates to the requested text range', async (t) => {
  const { bar, user, answer, mount, assertReveal, current, next, previous } = virtualChat(t)
  user('question', 100, 'visible needle')
  answer('answer', 120, 'first needle and second needle')
  const visible = mount('question', 'visible needle')
  bar.openFindBar('needle')
  await nextTurn()
  assert.equal(bar.getState().matches.length, 3, 'one mounted match and both unmounted occurrences')
  assert.equal(current()?.startContainer.parentElement, visible)
  next()
  await nextTurn()
  assertReveal('answer', 'response')
  assert.equal(current(), undefined, 'the previous range must not stand in for an unmounted result')
  const target = mount('answer', 'first needle and second needle', 'response')
  await waitForFind(() => current()?.startContainer.parentElement === target)
  assert.equal(current().startOffset, 6)
  assert.equal(bar.getState().matches.length, 3)
  next()
  await waitForFind(() => current()?.startOffset === 24)
  previous()
  await waitForFind(() => current()?.startOffset === 6)
  assert.equal(current().startContainer.parentElement, target)
})

test('virtual find reveals a folded reasoning fragment even when its response has the same key and query', async (t) => {
  const { bar, answer, mount, current, assertReveal, next } = virtualChat(t)
  answer('step', 120, 'response needle', 'details needle')
  const response = mount('step', 'response needle', 'response')
  bar.openFindBar('needle')
  await nextTurn()
  assert.equal(bar.getState().matches.length, 2, 'reasoning and response are distinct occurrences')
  assertReveal('step', 'reasoning')
  assert.equal(current(), undefined)
  const details = mount('step', 'details needle', 'reasoning')
  await waitForFind(() => current()?.startContainer.parentElement === details)
  assert.equal(bar.getState().currentIndex, 0)
  next()
  await waitForFind(() => current()?.startContainer.parentElement === response)
  assert.equal(bar.getState().currentIndex, 1)
})

test('virtual inline reasoning opens its disclosure and keeps an identical reply independently selectable', async (t) => {
  const fixture = virtualChat(t)
  const { bar, answer, mount, current, next } = fixture
  const text = 'identical needle'
  answer('step', 120, text, text)
  const row = mount('step', text)
  const reply = row.childNodes[0]
  const { clicks, details } = detailButtons(fixture, row, 'think', [{ id: 'inline', text }])
  bar.openFindBar('needle')
  await waitForFind(() => current()?.startContainer === details[0].node)
  assert.deepEqual(clicks, ['inline'])
  assert.equal(bar.getState().matches.length, 2)
  next()
  await waitForFind(() => current()?.startContainer === reply)
  assert.deepEqual(clicks, ['inline'])
  await bar.jumpToHit({ sessionId: 's', seq: 120, turn: 2, kind: 'assistant',
    query: 'needle', snippet: text, matchStart: 10, matchLength: 6 })
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().currentIndex, 1, 'an assistant hit must select the reply, even in an unsplit row')
  assert.equal(current()?.startContainer, reply)
})

// Keep the row's flat text-node list for the fixture's TreeWalker, and model
// each separate disclosure so a click on a sibling cannot reveal the target.
function detailButtons(fixture, row, type, items) {
  const { dom: { document }, mutate } = fixture
  const clicks = []
  const details = items.map(({ id, text }) => {
    const owner = document.createElement('div')
    const button = document.createElement('button')
    const node = document.createTextNode(text)
    node.parentElement = owner
    owner.parentElement = row
    button.parentElement = owner
    const thinking = type === 'think'
    if (thinking) {
      owner.setAttribute('data-variant', 'think')
      owner.dataset.variant = 'think'
      button.setAttribute('data-disclosure-row', '')
    } else {
      owner.setAttribute('data-chat-call-id', id)
      owner.dataset.chatCallId = id
      button.setAttribute('data-sample', 'bash')
      button.dataset.sample = 'bash'
    }
    button.setAttribute('aria-expanded', 'false')
    button.getClientRects = () => [{}]
    owner.getClientRects = () => [{}]
    const matches = (selector) => thinking ? selector.includes('data-variant') : selector.includes('data-chat-call-id')
    owner.closest = (selector) => matches(selector) ? owner : row.closest(selector)
    button.closest = (selector) => owner.closest(selector)
    owner.contains = (element) => element === button || element === node
    button.click = () => {
      clicks.push(id)
      button.setAttribute('aria-expanded', 'true')
      owner.childNodes.push(node)
      row.childNodes = [...details.filter((item) => clicks.includes(item.id)).map((item) => item.node), ...initial]
      mutate([{ type: 'childList', target: owner, addedNodes: [node], removedNodes: [] }])
    }
    return { owner, button, node, id }
  })
  const initial = row.childNodes.filter((node) => node.nodeValue)
  const select = (root, children) => {
    root.querySelectorAll = (selector) => {
      if (selector.includes('data-sample') || (type === 'think' && selector.includes('data-disclosure-row'))) {
        return children.map(({ button }) => button).filter((button) => !selector.includes('aria-expanded="false"')
          || button.getAttribute('aria-expanded') === 'false')
      }
      if (type === 'think' && selector.includes('data-variant')) return children.map(({ owner }) => owner)
      if (type === 'bash' && selector.includes('data-chat-call-id')) {
        const id = selector.match(/data-chat-call-id="([^"]+)"/)?.[1]
        return children.filter((item) => !id || item.id === id).map(({ owner }) => owner)
      }
      return []
    }
    root.querySelector = (selector) => root.querySelectorAll(selector)[0] ?? null
  }
  select(row, details)
  for (const item of details) select(item.owner, [item])
  if (type === 'bash') {
    for (const item of details.slice(1)) item.owner.parentElement = details[0].owner
    select(details[0].owner, details)
  }
  return { clicks, details }
}

function multipleReasons(t) {
  const fixture = virtualChat(t)
  const { add, mount } = fixture
  const items = [{ id: 'one', text: 'first needle' }, { id: 'two', text: 'second needle' }, { id: 'other', text: 'unrelated' }]
  add('step', 120, 'assistant-step', { status: 'settled', blocks: [
    ...items.map(({ text }) => ({ kind: 'reasoning', text })), { kind: 'text', text: 'reply' },
  ] })
  const row = mount('step', '', 'reasoning')
  return { ...fixture, ...detailButtons(fixture, row, 'think', items) }
}

test('virtual multiple reasoning blocks select only the sidebar snippet from the second block', async (t) => {
  const { bar, current, clicks, details } = multipleReasons(t)
  await bar.jumpToHit({ sessionId: 's', seq: 120, turn: 2, kind: 'thinking',
    query: 'needle', snippet: 'second needle', matchStart: 7, matchLength: 6 })
  assert.deepEqual(clicks, ['two'])
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().currentIndex, 1)
  assert.equal(current()?.startContainer, details[1].node)
})

test('virtual multiple reasoning blocks open only the requested detail on Next', async (t) => {
  const { bar, current, next, clicks, details } = multipleReasons(t)
  bar.openFindBar('needle')
  await waitForFind(() => current()?.startContainer === details[0].node)
  assert.equal(bar.getState().matches.length, 2)
  assert.deepEqual(clicks, ['one'])
  next()
  await nextTurn()
  assert.deepEqual(clicks, ['one', 'two'], 'Next must open the second reasoning block only')
  await waitForFind(() => current()?.startContainer === details[1].node)
  assert.equal(bar.getState().currentIndex, 1)
  assert.deepEqual(clicks, ['one', 'two'])
})

function nestedBashCalls(t) {
  const fixture = virtualChat(t)
  const { add, mount } = fixture
  const items = [{ id: 'parent', text: 'parent body' }, { id: 'sibling', text: 'sibling body' }, { id: 'target', text: 'output needle' }]
  const calls = items.map(({ id, text }, index) => ({
    kind: 'tool-result', callId: id, seq: 125 + index, name: 'bash', args: {},
    content: [{ type: 'text', text }], subCalls: [],
  }))
  calls[0].subCalls = calls.slice(1)
  add('tool', 120, 'tool-call', { root: calls[0] })
  const row = mount('tool', 'Bash parent Bash sibling Bash target')
  return { ...fixture, ...detailButtons(fixture, row, 'bash', items) }
}

test('virtual Bash sidebar jump selects the result by child sequence under the root anchor', async (t) => {
  const { bar, current, clicks, details } = nestedBashCalls(t)
  await bar.jumpToHit({ sessionId: 's', seq: 127, anchorSeq: 120, turn: 2, kind: 'tool',
    query: 'needle', snippet: 'output needle', matchStart: 7, matchLength: 6 })
  assert.deepEqual(clicks, ['target'])
  assert.equal(bar.getState().status, 'landed')
  assert.equal(current()?.startContainer, details[2].node)
})

test('virtual Bash result expands its own call when only the headers are mounted', async (t) => {
  const { bar, current, clicks, details } = nestedBashCalls(t)
  bar.openFindBar('needle')
  await nextTurn()
  assert.equal(bar.getState().matches.length, 1)
  assert.deepEqual(clicks, ['target'], 'expand the matching Bash call, never its parent or sibling')
  await waitForFind(() => current()?.startContainer === details[2].node)
  assert.equal(current().startOffset, 7)
  assert.deepEqual(clicks, ['target'])
})

test('virtual clipped match scrolls the inner group into view before moving the transcript', async (t) => {
  const { dom: { document }, bar, answer, mount, current, flow } = virtualChat(t)
  answer('step', 120, 'visible reply', 'clipped needle')
  const row = mount('step', 'clipped needle', 'reasoning')
  const rect = (top, height) => ({ top, bottom: top + height, height, left: 0, right: 300, width: 300 })
  function scroller(top, height, scrollHeight) {
    const element = document.createElement('div')
    element.style.overflowY = 'auto'
    element.scrollHeight = scrollHeight
    Object.defineProperties(element, { scrollTop: { value: 0, writable: true }, clientHeight: { value: height } })
    element.scrollTo = ({ top }) => { element.scrollTop = top }
    element.getBoundingClientRect = () => rect(top, height)
    return element
  }
  const outer = scroller(0, 900, 2000)
  outer.setAttribute('data-conversation-scroll', '')
  const inner = scroller(100, 150, 600)
  flow.parentElement = outer
  inner.parentElement = flow
  row.parentElement = inner
  const closest = row.closest
  row.closest = (selector) => selector === '[data-conversation-scroll]' ? outer : closest(selector)
  const range = document.createRange
  row.getBoundingClientRect = () => rect(450 - inner.scrollTop - outer.scrollTop, 20)
  document.createRange = () => ({ ...range(), getBoundingClientRect: row.getBoundingClientRect,
    getClientRects: () => [row.getBoundingClientRect()] })
  bar.openFindBar('needle')
  await nextTurn()
  assert.equal(current()?.startContainer.parentElement, row)
  const hit = current().getBoundingClientRect()
  const viewport = inner.getBoundingClientRect()
  assert.ok(hit.top >= viewport.top && hit.bottom <= viewport.bottom,
    `match [${hit.top}, ${hit.bottom}] clipped by group [${viewport.top}, ${viewport.bottom}]`)
  assert.equal(outer.scrollTop, 0, 'group is already visible within the transcript')
})

test('virtual find reveals folded tool output while excluding hidden nodes from the count', async (t) => {
  const { bar, setNode, add, user, mount, assertReveal, current } = virtualChat(t)
  setNode('hidden', 100, undefined, { kind: 'user', visibility: 'hidden', data: { content: [{ type: 'text', text: 'hidden needle' }] } })
  add('tool', 114, 'tool-call', { root: {
    kind: 'tool-result', seq: 115, callId: 'read-result', name: 'read', args: {}, subCalls: [],
    content: [{ type: 'text', text: 'tool output needle' }],
  } })
  user('tail', 140, 'visible question')
  mount('tail', 'visible question')
  bar.openFindBar('needle')
  await nextTurn()
  assert.equal(bar.getState().matches.length, 1, 'only the folded tool output is searchable')
  assertReveal('tool')
  const output = mount('tool', 'tool output needle')
  await waitForFind(() => current()?.startContainer.parentElement === output)
  assert.equal(current().startOffset, 12)
})

test('virtual Previous skips an unmounted nonmatch page and reveals the nearest older user message', async (t) => {
  const { session, user, mount, bar, previous, publishPage, requests, assertReveal, current } = virtualChat(t)
  user('tail', 100, 'latest needle')
  mount('tail', 'latest needle')
  let pulls = 0
  session.loadOlder = () => {
    pulls++
    if (pulls === 1) {
      user('middle', 90, 'no match here')
      publishPage(90)
    } else if (pulls === 2) {
      user('near', 70, 'near needle')
      user('far', 60, 'far needle')
      publishPage(60)
    } else assert.fail('paged past the nearest hit')
  }
  bar.openFindBar('needle')
  await nextTurn()
  assert.equal(pulls, 0)
  previous()
  await waitForFind(() => requests.some(({ detail }) => detail.key === 'near')
    || (pulls > 0 && bar.getState().earlierStatus && bar.getState().earlierStatus !== 'find.earlierSearching'))
  assert.equal(pulls, 2, 'the nonmatching page must not wait for a DOM mount')
  assertReveal('near')
  const near = mount('near', 'near needle')
  await waitForFind(() => current()?.startContainer.parentElement === near)
  assert.equal(bar.getState().matches.length, 3)
  assert.equal(bar.getState().currentIndex, 1)
  assert.equal(pulls, 2)
})

test('virtual sidebar jump loads the exact older sequence and waits for folded details before landing', async (t) => {
  const { bar, session, answer, mount, publishPage, requests, assertReveal, current } = virtualChat(t)
  answer('other', 120, 'other needle')
  mount('other', 'other needle', 'response')
  const loads = []
  session.loadThrough = (seq) => {
    loads.push(seq)
    answer('older', 50, 'reply needle', 'precise needle in details')
    publishPage(50)
    mount('older', 'reply needle', 'response')
  }
  const jump = bar.jumpToHit({ sessionId: 's', seq: 50, turn: 1, kind: 'thinking',
    query: 'needle', snippet: 'precise needle in details', matchStart: 8, matchLength: 6 })
  await waitForFind(() => requests.length > 0 || bar.getState().status !== 'jumping')
  assert.deepEqual(loads, [50])
  assertReveal('older', 'reasoning')
  assert.equal(bar.getState().status, 'jumping')
  const details = mount('older', 'precise needle in details', 'reasoning')
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(current()?.startContainer.parentElement, details)
  assert.deepEqual(loads, [50])
})

test('virtual find discards pending matches on revocation even when the requested row mounts late', async (t) => {
  const { user, bar, state, mount, requests, assertReveal, highlights } = virtualChat(t)
  user('offscreen', 100, 'private needle')
  user('tail', 140, 'visible tail')
  mount('tail', 'visible tail')
  bar.openFindBar('needle')
  await nextTurn()
  assertReveal('offscreen')
  const count = requests.length
  state({ historyAvailability: 'unavailable' })
  mount('offscreen', 'private needle')
  await waitForFind(() => bar.getState().message === 'find.historyUnavailable')
  await new Promise((resolve) => setTimeout(resolve, 200))
  assert.equal(bar.getState().matches.length, 0)
  assert.equal(bar.getState().currentIndex, -1)
  assert.equal(highlights.has('dcs-find-match'), false)
  assert.equal(highlights.has('dcs-find-current'), false)
  assert.equal(requests.length, count)
})

test('Previous scans successive new pages and selects the nearest delayed match in DOM order', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage, mutate } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'No tail hit here')
  setNode('tail', 120)
  const { bar, key } = findBarControls(fixture, t)
  bar.openFindBar('needle')
  assert.equal(bar.getState().matches.length, 0)
  let requests = 0
  session.loadOlder = () => {
    requests++
    if (requests === 1) {
      setNode('no-hit', 90, 'No match in this page')
      publishPage(90)
      mount('no-hit', 90, 'No match in this page')
    } else if (requests === 2) {
      setNode('nearest', 80, 'nearest needle')
      setNode('earliest', 70, 'earliest needle')
      publishPage(70)
    } else assert.fail('search paged past the first matching page')
  }
  key(true)
  await waitForFind(() => requests === 2)
  assert.equal(bar.getState().earlierStatus, 'find.earlierSearching')
  mount('nearest', 80, 'nearest needle')
  mutate([{ type: 'childList', target: mount.flow }])
  await nextTurn()
  assert.equal(bar.getState().earlierStatus, 'find.earlierSearching')
  mount('earliest', 70, 'earliest needle')
  mutate([{ type: 'childList', target: mount.flow }])
  await waitForFind(() => bar.getState().earlierStatus === '')
  assert.equal(bar.getState().matches[bar.getState().currentIndex].rowKey, 'nearest')
  assert.equal(requests, 2)
})

test('metadata-only history advances to the next page when public Chat and DOM remain unchanged', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Only needle in the current window')
  setNode('tail', 120)
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  session.loadOlder = () => {
    requests++
    if (requests === 1) publishPage(70)
    else if (requests === 2) {
      setNode('older', 40, 'Older needle')
      publishPage(40)
      mount('older', 40, 'Older needle')
    } else assert.fail('search continued past the match')
  }
  bar.openFindBar('needle')
  previous()
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'older')
  assert.equal(requests, 2)
})

test('a same-key history row waits for the new reading sequence and scans the committed content', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage, mutate } = fixture
  const mount = renderTestRows(dom.document)
  const partial = mount('partial', 110, 'Original text')
  setNode('partial', 110)
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  session.loadOlder = () => {
    requests++
    setNode('partial', 70, 'Committed needle')
    publishPage(70)
  }
  bar.openFindBar('needle')
  previous()
  await waitForFind(() => requests === 1)
  await nextTurn()
  assert.equal(bar.getState().matches.length, 0)
  assert.equal(bar.getState().earlierStatus, 'find.earlierSearching')
  partial.dataset.chatReadingSeq = '70'
  partial.childNodes[0].nodeValue = 'Committed needle'
  mutate([{ type: 'childList', target: mount.flow }])
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'partial')
  assert.equal(requests, 1)
})

// Polling uses performance.now() for the same budget that setTimeout enforces.
// Flush promise continuations between ticks so the next retry can arm its timer.
function timedHistory(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })
  const fixture = historyFixture({ clock: () => Date.now() })
  const settle = async (predicate) => {
    for (let elapsed = 0; elapsed <= 3000; elapsed += 50) {
      await nextTurn()
      if (predicate()) return
      t.mock.timers.tick(50)
    }
    assert.fail('find state did not settle')
  }
  return { fixture, settle }
}

test('an unmapped page offers a chat remount instead of asking for repeated blind retries', async (t) => {
  const { fixture, settle } = timedHistory(t)
  const { dom, session, setNode, publishPage } = fixture
  renderTestRows(dom.document)('tail', 120, 'Current needle')
  setNode('tail', 120)
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  session.loadOlder = () => {
    requests++
    setNode('tail', 120, 'Changed without a mappable renderer')
    publishPage(70)
  }
  bar.openFindBar('needle')
  previous()
  await settle(() => bar.getState().earlierStatus === 'find.earlierContinue')
  assert.equal(Date.now(), 2000)
  previous()
  await settle(() => bar.getState().earlierStatus === 'find.earlierReopen')
  assert.equal(Date.now(), 4000)
  assert.equal(requests, 1)
})

test('reverse navigation cancels an in-flight earlier search without selecting its result', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Current needle')
  setNode('tail', 120)
  const { bar, key } = findBarControls(fixture, t)
  const pending = Promise.withResolvers()
  let requests = 0
  session.loadOlder = async () => {
    requests++
    await pending.promise
    setNode('older', 70, 'Older needle')
    publishPage(70)
    mount('older', 70, 'Older needle')
  }
  bar.openFindBar('needle')
  key(true)
  await waitForFind(() => requests === 1)
  key(false)
  pending.resolve()
  await nextTurn()
  assert.equal(bar.getState().matches[bar.getState().currentIndex].rowKey, 'tail')
  key(true)
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'older')
  assert.equal(requests, 1)
})

test('Next and Enter keep zero and one loaded match in place with older history available', async (t) => {
  const fixture = historyFixture()
  const { dom, session, highlights } = fixture
  renderTestRows(dom.document)('tail', 120, 'Current needle')
  let requests = 0
  session.loadOlder = () => { requests++ }
  const { bar, key, next, nextDisabled } = findBarControls(fixture, t)
  bar.openFindBar('absent')
  await waitForFind(() => bar.getState().message === 'find.loadedNoResults')
  assert.equal(nextDisabled(), true)
  key(false)
  assert.equal(bar.getState().currentIndex, -1)
  assert.equal(highlights.has('dcs-find-current'), false)

  bar.openFindBar('needle')
  await waitForFind(() => bar.getState().matches.length === 1)
  const range = highlights.get('dcs-find-current').ranges[0]
  for (const advance of [next, () => key(false)]) {
    advance()
    assert.equal(bar.getState().currentIndex, 0)
    const current = highlights.get('dcs-find-current').ranges[0]
    assert.equal(current.startContainer, range.startContainer)
    assert.equal(current.startOffset, range.startOffset)
  }
  assert.equal(requests, 0)
})

test('Next wraps after the full match count even when painting is truncated', async (t) => {
  const fixture = historyFixture()
  const { dom, session, highlights } = fixture
  renderTestRows(dom.document)('many', 120, 'needle '.repeat(5100))
  let requests = 0
  session.loadOlder = () => { requests++ }
  const { bar, key, next } = findBarControls(fixture, t)
  bar.openFindBar('needle')
  await waitForFind(() => bar.getState().matches.length === 5100)
  const painted = highlights.get('dcs-find-match').ranges
  assert.equal(painted.length, 2000)
  const createRange = dom.document.createRange
  let allocated = 0
  dom.document.createRange = () => { allocated++; return createRange() }
  key(false)
  await waitForFind(() => bar.getState().currentIndex === 1)
  assert.ok(allocated <= 2, `${allocated} Range allocations for one navigation`)
  for (let index = 2; index < 5100; index++) key(false)
  assert.equal(bar.getState().currentIndex, 5099)
  assert.equal(highlights.get('dcs-find-current').ranges[0].startOffset, 5099 * 'needle '.length)
  next()
  assert.equal(bar.getState().currentIndex, 0)
  assert.equal(highlights.get('dcs-find-current').ranges[0].startOffset, 0)
  assert.equal(highlights.get('dcs-find-match').ranges.length, 2000)
  assert.equal(bar.getState().message, 'find.extra.matchLimit')
  assert.equal(requests, 0)
})

test('an unrelated live tail publication does not invalidate an older page check', async () => {
  const { client, ctx, session, setNode, publishPage, makeSearch } = historyFixture()
  setNode('boundary', 120, 'window edge')
  setNode('tail', 150, 'old tail')
  const pending = Promise.withResolvers()
  session.loadOlder = () => { setNode('older', 70, 'Older needle'); publishPage(70) }
  const search = makeSearch(client.dcsCreateHistoryPager(ctx))(() => pending.promise)
  await nextTurn()
  setNode('tail', 150, 'updated tail')
  pending.resolve({ status: 'match', match: 'older' })
  assert.equal((await search).match, 'older')
})

test('Previous checks a host-published page before starting a more distant request', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage, mutate } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Current message')
  setNode('tail', 120)
  const { bar, key } = findBarControls(fixture, t)
  bar.openFindBar('needle')
  setNode('near', 70, 'Nearest needle')
  publishPage(70)
  let requests = 0
  session.loadOlder = () => { requests++; assert.fail('skipped a host-published page') }
  key(true)
  await waitForFind(() => bar.getState().earlierStatus === 'find.earlierSearching')
  assert.equal(requests, 0)
  mount('near', 70, 'Nearest needle')
  mutate([{ type: 'childList', target: mount.flow }])
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'near')
  assert.equal(requests, 0)
})

test('a mounted placeholder for an older message cannot establish an empty page', async (t) => {
  const { fixture, settle } = timedHistory(t)
  const { dom, session, setNode, publishPage, mutate } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Current message')
  setNode('tail', 120)
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  let near
  session.loadOlder = () => {
    requests++
    assert.equal(requests, 1)
    setNode('near', 70, 'Nearest needle')
    publishPage(70)
    near = mount('near', 70, 'Loading content')
  }
  bar.openFindBar('needle')
  previous()
  await settle(() => bar.getState().earlierStatus === 'find.earlierReopen' || bar.getState().earlierStatus === 'find.earlierContinue')
  assert.equal(requests, 1)
  near.childNodes[0].nodeValue = 'Nearest needle'
  mutate([{ type: 'childList', target: mount.flow }])
  previous()
  await settle(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'near')
  assert.equal(requests, 1)
})

test('later navigation rechecks updated rows in the confirmed window during cancellation', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, mutate } = fixture
  const mount = renderTestRows(dom.document)
  const later = mount('later', 150, 'Stale needle')
  mount('current', 120, 'Current needle')
  setNode('later', 150)
  setNode('current', 120)
  const { bar, key } = findBarControls(fixture, t)
  const pending = Promise.withResolvers()
  session.loadOlder = () => pending.promise
  t.after(() => pending.resolve())
  bar.openFindBar('needle')
  key(true)
  await waitForFind(() => bar.getState().earlierStatus === 'find.earlierSearching')
  later.childNodes[0].nodeValue = 'The stream replaced the match'
  mutate([{ type: 'characterData', target: { nodeType: 3, parentElement: later } }])
  key(false)
  await waitForFind(() => bar.getState().matches.length === 1)
  assert.equal(bar.getState().matches[bar.getState().currentIndex].rowKey, 'current')
})

function giveMarkdownBody(document, row, blocks) {
  const body = document.createElement('div')
  const rawNodes = []
  function append(parent, value) {
    if (typeof value === 'string') {
      const node = { nodeType: 3, nodeValue: value, parentElement: parent }
      parent.childNodes.push(node)
      rawNodes.push(node)
      return
    }
    const [name, children, href] = value
    const el = document.createElement(name)
    if (href) {
      el.setAttribute('href', href)
      const glyph = document.createElement('svg')
      glyph.localName = 'svg'
      glyph.setAttribute('aria-hidden', 'true')
      el.appendChild(glyph)
    }
    parent.appendChild(el)
    for (const child of children) append(el, child)
    el.textContent = children.map((child) => typeof child === 'string' ? child : child[1].join('')).join('')
  }
  for (const [index, block] of blocks.entries()) {
    if (index > 0) append(body, '\n')
    append(body, block)
  }
  row.querySelectorAll = (selector) => selector === '[data-text-interaction-source]' ? [body] : []
  const walker = document.createTreeWalker
  document.createTreeWalker = (element, kind, filter) => {
    if (element !== row) return walker(element, kind, filter)
    const queue = rawNodes.filter((node) => filter.acceptNode(node) === 1)
    return { nextNode: () => queue.shift() }
  }
}

test('committed standard Markdown structure can confirm an empty page and then select a later page match', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Current message')
  setNode('tail', 120)
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  session.loadOlder = () => {
    requests++
    const first = requests === 1
    const seq = first ? 70 : 40
    const key = first ? 'near' : 'far'
    const text = first ? '# Heading\n\nE2E_PAGE_001 uses **bold**, _emphasis_, `code`, and [link](https://example.test/a)' : 'Use **needle** here'
    const row = mount(key, seq, '')
    giveMarkdownBody(dom.document, row, first ? [
      ['h1', ['Heading']], ['p', ['E2E_PAGE_001 uses ', ['strong', ['bold']], ', ', ['em', ['emphasis']], ', ', ['code', ['code']], ', and ', ['a', ['link'], 'https://example.test/a']]],
    ] : [['p', ['Use ', ['strong', ['needle']], ' here']]])
    setNode(key, seq, undefined, { kind: 'assistant-step', data: { status: 'settled', blocks: [{ kind: 'text', text }] } })
    publishPage(seq)
  }
  bar.openFindBar('needle')
  previous()
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'far')
  assert.equal(requests, 2)
})

test('same-row prepend compares against the selected occurrence after its offset moves', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage } = fixture
  const mount = renderTestRows(dom.document)
  const partial = mount('partial', 110, 'needle previous selected text')
  setNode('partial', 110, 'needle previous selected text')
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  session.loadOlder = () => {
    requests++
    assert.equal(requests, 1)
    const text = 'Earlier needle in this row. needle previous selected text'
    partial.dataset.chatReadingSeq = '70'
    partial.childNodes[0].nodeValue = text
    setNode('partial', 70, text)
    publishPage(70)
  }
  bar.openFindBar('needle')
  assert.equal(bar.getState().matches[bar.getState().currentIndex].rawStart, 0)
  previous()
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rawStart === 8)
  assert.equal(requests, 1)
})

test('plain or stale look-alike Markdown text cannot confirm the published body', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage, mutate } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Current message')
  setNode('tail', 120)
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  let row
  session.loadOlder = () => {
    requests++
    assert.equal(requests, 1)
    row = mount('near', 70, '')
    giveMarkdownBody(dom.document, row, [['p', ['Use needle here']]])
    setNode('near', 70, undefined, {
      kind: 'assistant-step', data: { status: 'settled', blocks: [{ kind: 'text', text: 'Use **needle** here' }] },
    })
    publishPage(70)
  }
  bar.openFindBar('needle')
  previous()
  await waitForFind(() => row !== undefined)
  await nextTurn()
  assert.equal(bar.getState().matches.length, 0)
  assert.equal(bar.getState().earlierStatus, 'find.earlierSearching')
  giveMarkdownBody(dom.document, row, [['p', ['Use ', ['strong', ['needle']], ' here with stale suffix']]])
  mutate([{ type: 'childList', target: row }])
  await nextTurn()
  assert.equal(bar.getState().matches.length, 0)
  giveMarkdownBody(dom.document, row, [['p', ['Use ', ['strong', ['needle']], ' here']]])
  mutate([{ type: 'childList', target: row }])
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'near')
  assert.equal(requests, 1)
})

test('continuing after a page budget keeps the checked row evidence for a same-key update', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Current message')
  setNode('tail', 120)
  const { bar, previous } = findBarControls(fixture, t)
  let requests = 0
  let partial
  session.loadOlder = () => {
    requests++
    if (requests < 4) {
      const seq = 100 - requests * 20
      const key = 'page-' + requests
      const text = 'No match in page ' + requests
      const row = mount(key, seq, text)
      setNode(key, seq, text)
      publishPage(seq)
      if (requests === 3) partial = row
      return
    }
    assert.equal(requests, 4)
    partial.dataset.chatReadingSeq = '20'
    partial.childNodes[0].nodeValue = 'Updated needle'
    setNode('page-3', 20, 'Updated needle')
    publishPage(20)
  }
  bar.openFindBar('needle')
  previous()
  await waitForFind(() => bar.getState().earlierStatus === 'find.earlierContinue')
  assert.equal(requests, 3)
  previous()
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'page-3')
  assert.equal(requests, 4)
})

test('a rebuilt identical user node does not block the next page', async (t) => {
  const fixture = historyFixture()
  const { dom, session, setNode, publishPage } = fixture
  const mount = renderTestRows(dom.document)
  mount('tail', 120, 'Current message')
  setNode('tail', 120)
  const { bar, previous } = findBarControls(fixture, t)
  const user = () => ({
    kind: 'user', readingSeq: 70, visibility: 'visible', groupTree: 'exchange',
    location: { kind: 'step', turn: { turn: 1 }, step: { step: 1 } },
    data: { kind: 'user', messageId: 'test-user', seq: 70, time: 123,
      content: [{ type: 'text', text: 'Unchanged user message' }], source: { kind: 'user' } },
  })
  let requests = 0
  session.loadOlder = () => {
    requests++
    setNode('user', 70, undefined, user())
    if (requests === 1) {
      mount('user', 70, 'Unchanged user message')
      publishPage(70)
    } else {
      assert.equal(requests, 2)
      mount('older', 40, 'Earlier needle')
      setNode('older', 40, 'Earlier needle')
      publishPage(40)
    }
  }
  bar.openFindBar('needle')
  previous()
  await waitForFind(() => bar.getState().matches[bar.getState().currentIndex]?.rowKey === 'older')
  assert.equal(requests, 2)
})

/* ---------------- Chat's own navigation service (client/src/28) ----------- */

// One mounted main view places a named row through the plugin's own contract.
// A request stays pending until the test answers it, so a row commits exactly
// when the test decides, like a virtual Chat does.
function withChatNavigation(fixture, options = {}) {
  const { ctx, dom: { document } } = fixture
  const flow = fixture.flow
  const regionRoot = fixture.region
  const root = document.createElement('div')
  // The frame of a Chat view owns both of its transcript roots.
  const owned = [flow, regionRoot].filter((element) => element && typeof element.contains === 'function')
  root.contains = (element) => owned.some((owner) => owner === element || owner.contains(element))
  const calls = []
  let pending = null
  const view = {
    sessionId: 's', variant: 'main', root, scrollport: root,
    pauseFollowing: () => () => {},
    seek(target, signal) {
      calls.push({ target, signal })
      return new Promise((resolve) => { pending = { resolve, target } })
    },
  }
  const views = [view]
  // An embedded occurrence of the same session is published beside the main one.
  if (options.embedded) views.push({ ...view, variant: 'embedded' })
  if (options.embeddedOnly) views.splice(0, views.length, { ...view, variant: 'embedded' })
  if (options.service !== false) {
    ctx.get = (name) => (name === 'chatNavigation'
      ? { getSnapshot: () => views, subscribe: () => () => {} }
      : undefined)
  }
  // A rebinding registers a fresh view object for the same session and roots,
  // exactly like a Chat view that remounts.
  const rebind = () => {
    const replacement = { ...view, seek: () => { rebinds.push(true); return Promise.resolve(null) } }
    views.splice(0, views.length, replacement)
    return replacement
  }
  const rebinds = []
  const nodes = fixture.chat.nodes
  const readNode = nodes.get.bind(nodes)
  const overrides = new Map()
  nodes.get = (key) => (overrides.has(key) ? overrides.get(key) : readNode(key))
  /** Replace one Node in the authorized store, as a re-assembled page would. */
  const replaceNode = (key, patch) => overrides.set(key, { ...readNode(key), ...patch })
  /** Withdraw one Node from the authorized store. */
  const withdrawNode = (key) => overrides.set(key, undefined)
  // Chat places a row without its own landing notice, so the plugin sends the
  // one notice on the row itself.
  const landedOn = (row) => row.dispatchedEvents.filter((event) => event.type === 'dsh:chat-search-landed').length
  const landedCount = () => [flow, regionRoot].filter(Boolean)
    .flatMap((element) => element.querySelectorAll('*'))
    .reduce((total, row) => total + landedOn(row), 0)
  const answer = (row) => {
    const request = pending
    pending = null
    request?.resolve(row)
  }
  return { ...fixture, view, calls, rebinds, rebind, replaceNode, withdrawNode, landedOn, landedCount, answer }
}

function chatNavigationFixture(t, options) {
  return withChatNavigation(virtualChat(t), options)
}

// A hit outside the live window: history must be paged before any store can
// name it, and only then may one request own the landing.
function pagedNavigationFixture(t, options) {
  const fixture = chatNavigationFixture(t, options)
  const { user, publishPage, session } = fixture
  user('later', 120, 'another needle here')
  session.loadThrough = (seq) => {
    user('target', seq, 'the indexed needle')
    publishPage(seq)
  }
  return fixture
}

const indexedNeedleHit = { sessionId: 's', seq: 50, turn: 1, kind: 'user',
  query: 'needle', snippet: 'the indexed needle', matchStart: 12, matchLength: 6 }

test('a covered hit outside the live window is placed by Chat and notifies landing once', async (t) => {
  const { bar, calls, landedOn, landedCount, requests, answer, mount } = pagedNavigationFixture(t)
  const jump = bar.jumpToHit(indexedNeedleHit)
  await waitForFind(() => calls.length > 0)
  assert.equal(requests.length, 0, 'the legacy reveal event must not precede the request')
  const { target } = calls[0]
  assert.equal(target.sessionId, 's')
  assert.equal(target.seq, 50)
  assert.equal(target.key, 'target')
  assert.equal(target.part, undefined, 'a user row names no part')
  const row = mount('target', 'the indexed needle')
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
  assert.equal(landedOn(row), 1, 'a placed row notifies landing exactly once')
  assert.equal(landedCount(), 1, 'no other row notifies landing')
  assert.equal(calls.length, 1, 'one request owns the landing')
})

test('a refused request ends the jump without the legacy path and without a landing notice', async (t) => {
  const { bar, calls, landedCount, requests, answer } = pagedNavigationFixture(t)
  const jump = bar.jumpToHit(indexedNeedleHit)
  await waitForFind(() => calls.length > 0)
  answer(null)
  await jump
  assert.equal(calls.length, 1, 'a refusal must not retry through the service')
  assert.equal(requests.length, 0, 'a refusal must not start the legacy reveal')
  assert.equal(landedCount(), 0, 'a refusal must not notify landing')
  assert.equal(bar.getState().status, 'not-found')
  // The refusal reuses the existing not-found copy: no new user-visible wording.
  assert.equal(bar.toastStore.getSnapshot().text, '该条已不在当前会话历史中')
  assert.equal(bar.toastStore.getSnapshot().tone, 'error')
})

test('a cancelled request neither falls back nor notifies landing', async (t) => {
  const { bar, calls, landedCount, requests } = pagedNavigationFixture(t)
  const jump = bar.jumpToHit(indexedNeedleHit)
  await waitForFind(() => calls.length > 0)
  bar.closeFindBar()
  await jump
  assert.equal(requests.length, 0, 'a cancelled request must not start the legacy reveal')
  assert.equal(landedCount(), 0, 'a cancelled request must not notify landing')
  assert.equal(bar.getState().status, 'idle')
})

test('an older Core without the navigation service keeps the legacy path', async (t) => {
  const { bar, calls, requests, mount } = pagedNavigationFixture(t, { service: false })
  const jump = bar.jumpToHit(indexedNeedleHit)
  await waitForFind(() => requests.length > 0)
  assert.equal(calls.length, 0, 'no service means no request')
  const row = mount('target', 'the indexed needle')
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
})

test('two same-text rows are told apart by the requested key', async (t) => {
  const { bar, calls, landedCount, requests, answer, mount, user } = chatNavigationFixture(t)
  user('first', 100, 'the same needle text')
  user('second', 120, 'the same needle text')
  const hit = { sessionId: 's', seq: 120, turn: 2, kind: 'user',
    query: 'needle', snippet: 'the same needle text', matchStart: 9, matchLength: 6 }
  const refused = bar.jumpToHit(hit)
  await waitForFind(() => calls.length > 0)
  assert.equal(calls[0].target.key, 'second', 'the request names the hit, never a look-alike row')
  // A confirmed row that is not the requested one is not a landing at all.
  answer(mount('first', 'the same needle text'))
  await refused
  assert.equal(bar.getState().status, 'idle', 'the jump ends quietly instead of landing on a look-alike')
  assert.equal(requests.length, 0, 'the legacy reveal must not stand in for it')
  assert.equal(landedCount(), 0, 'a look-alike row must not notify landing')
  const row = mount('second', 'the same needle text')
  const landed = bar.jumpToHit(hit)
  await waitForFind(() => calls.length > 1)
  answer(row)
  await landed
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
})

test('a hit the opened detached region already names is placed inside that region', async (t) => {
  const { bar, calls, landedOn, answer, mountRegion } = withChatNavigation(withHistoryRegion(t))
  const jump = bar.jumpToHit({ sessionId: 's', seq: 70, turn: 1, kind: 'user',
    query: 'needle', snippet: 'historic needle', matchStart: 9, matchLength: 6 })
  await waitForFind(() => calls.length > 0)
  assert.equal(calls[0].target.key, 'old', 'the region names the hit before the live window')
  assert.equal(calls[0].target.seq, 70)
  const row = mountRegion('old')
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
  assert.equal(landedOn(row), 1)
})

test('a tool hit names its row by its own sub-call sequence', async (t) => {
  const { bar, calls, answer, current, clicks, details } = withChatNavigation(nestedBashCalls(t))
  const jump = bar.jumpToHit({ sessionId: 's', seq: 127, anchorSeq: 120, turn: 2, kind: 'tool',
    query: 'needle', snippet: 'output needle', matchStart: 7, matchLength: 6 })
  await waitForFind(() => calls.length > 0)
  // The request carries the row's own durable position; the hit sequence only
  // selects the sub-call inside it.
  assert.equal(calls[0].target.key, 'tool')
  assert.equal(calls[0].target.seq, 120)
  answer(details[0].owner.parentElement)
  await jump
  assert.deepEqual(clicks, ['target'], 'only the indexed sub-call is opened')
  assert.equal(bar.getState().status, 'landed')
  assert.equal(current()?.startContainer, details[2].node)
})

test('a hit no authorized store can name exactly never reaches the navigation service', async (t) => {
  const { bar, calls, requests, chat, user, add } = chatNavigationFixture(t)
  user('duplicate-a', 100, 'duplicate needle')
  user('duplicate-b', 100, 'duplicate needle')
  add('running', 130, 'assistant-step', { status: 'running', blocks: [{ kind: 'text', text: 'running needle' }] })
  // A row without a durable position can only be named by its anchor.
  chat.nodes.get('running').readingSeq = null
  for (const hit of [
    { sessionId: 's', seq: 100, turn: 2, kind: 'user', query: 'needle', snippet: 'duplicate needle' },
    { sessionId: 's', seq: 130, turn: 2, kind: 'assistant', query: 'needle', snippet: 'running needle' },
  ]) {
    const before = requests.length
    const jump = bar.jumpToHit(hit)
    await waitForFind(() => requests.length > before)
    bar.closeFindBar()
    await jump
  }
  assert.equal(calls.length, 0, 'an ambiguous or still-running hit is never requested')
})

test('a store that has published no Nodes yet is waited out without the legacy path', async (t) => {
  const { bar, calls, requests, answer, mount, ctx, user } = chatNavigationFixture(t)
  user('target', 120, 'the indexed needle')
  const { views } = ctx.uiConversation.binding(ctx.sessions.binding('s')).snapshot.getSnapshot()
  const published = views.get
  views.get = () => undefined
  const jump = bar.jumpToHit({ sessionId: 's', seq: 120, turn: 2, kind: 'user',
    query: 'needle', snippet: 'the indexed needle', matchStart: 12, matchLength: 6 })
  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.equal(calls.length, 0, 'no request while no authorized store can name the hit')
  assert.equal(requests.length, 0, 'the legacy reveal must not start while the store settles')
  views.get = published
  await waitForFind(() => calls.length > 0)
  assert.equal(requests.length, 0, 'the settled store is still placed by Chat alone')
  assert.equal(calls[0].target.key, 'target')
  const row = mount('target', 'the indexed needle')
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
})

/* --------- a confirmed placement is re-checked before it lands ---------- */

const liveNeedleHit = { sessionId: 's', seq: 120, turn: 2, kind: 'user',
  query: 'needle', snippet: 'the indexed needle', matchStart: 12, matchLength: 6 }

test('a view that rebinds while the jump waits ends it without landing on the stale row', async (t) => {
  const { bar, calls, rebind, rebinds, landedCount, requests, answer, mount, user } = chatNavigationFixture(t)
  user('target', 120, 'the indexed needle')
  const jump = bar.jumpToHit(liveNeedleHit)
  await waitForFind(() => calls.length > 0)
  const row = mount('target', 'the indexed needle')
  // The same session and roots are published again by a fresh view object while
  // the old view's row is still connected.
  rebind()
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'idle', 'a rebinding ends the jump quietly')
  assert.equal(requests.length, 0, 'the legacy reveal must not stand in for it')
  assert.equal(landedCount(), 0, 'a stale row must not notify landing')
  assert.deepEqual(rebinds, [], 'the replacement view must not inherit the old request')
})

// The anchor still names the hit, so only the durable position the request
// carried tells the moved Node apart from the placed one.
test('a Node whose durable position changed while the jump waited is no longer a landing', async (t) => {
  const { bar, calls, landedCount, requests, answer, mount, replaceNode, user } = chatNavigationFixture(t)
  user('target', 120, 'the indexed needle')
  const jump = bar.jumpToHit(liveNeedleHit)
  await waitForFind(() => calls.length > 0)
  assert.equal(calls[0].target.seq, 120)
  const row = mount('target', 'the indexed needle')
  replaceNode('target', { readingSeq: 121 })
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'idle', 'the row no longer names the hit')
  assert.equal(requests.length, 0, 'the legacy reveal must not stand in for it')
  assert.equal(landedCount(), 0, 'a moved row must not notify landing')
})

test('a confirmed row whose own sequence no longer matches the request is not a landing', async (t) => {
  const { bar, calls, landedCount, requests, answer, mount, user } = chatNavigationFixture(t)
  user('target', 120, 'the indexed needle')
  const jump = bar.jumpToHit(liveNeedleHit)
  await waitForFind(() => calls.length > 0)
  const row = mount('target', 'the indexed needle')
  // The store still publishes the Node, but the row Chat confirmed now carries
  // another reading sequence.
  row.dataset.chatReadingSeq = '121'
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'idle', 'the confirmed row is not the requested one')
  assert.equal(requests.length, 0, 'the legacy reveal must not stand in for it')
  assert.equal(landedCount(), 0, 'a mismatched row must not notify landing')
})

test('a confirmed row outside the answering view is not a landing', async (t) => {
  const { bar, calls, landedCount, requests, answer, mount, user, flow } = chatNavigationFixture(t)
  user('target', 120, 'the indexed needle')
  const jump = bar.jumpToHit(liveNeedleHit)
  await waitForFind(() => calls.length > 0)
  const row = mount('target', 'the indexed needle')
  // The row is still connected, but no longer inside the view that answered.
  const previous = flow.contains
  flow.contains = (element) => element === row ? false : previous(element)
  answer(row)
  await jump
  flow.contains = previous
  assert.equal(bar.getState().status, 'idle', 'a row outside the answering view is not a landing')
  assert.equal(requests.length, 0, 'the legacy reveal must not stand in for it')
  assert.equal(landedCount(), 0, 'a detached row must not notify landing')
})

test('an embedded occurrence of the same session never answers the request', async (t) => {
  const { bar, calls, landedCount, requests, answer, mount, user } = chatNavigationFixture(t, { embeddedOnly: true })
  user('target', 120, 'the indexed needle')
  const jump = bar.jumpToHit(liveNeedleHit)
  await waitForFind(() => requests.length > 0)
  assert.equal(calls.length, 0, 'only a main view may place a jump')
  const row = mount('target', 'the indexed needle')
  await jump
  assert.equal(bar.getState().status, 'landed', 'the legacy path still lands it')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
  assert.equal(landedCount(), 0)
})

test('a main view beside an embedded occurrence of the same session still answers', async (t) => {
  const { bar, calls, requests, answer, mount, user } = chatNavigationFixture(t, { embedded: true })
  user('target', 120, 'the indexed needle')
  const jump = bar.jumpToHit(liveNeedleHit)
  await waitForFind(() => calls.length > 0)
  assert.equal(calls.length, 1, 'exactly one main view is selected')
  assert.equal(requests.length, 0)
  const row = mount('target', 'the indexed needle')
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
})

test('a streamed answer that settled at another sequence is requested by its durable position', async (t) => {
  const { bar, calls, answer, mount, add, chat } = chatNavigationFixture(t)
  // A live window row keeps its streaming anchor while its durable position is
  // the settled message sequence; only the latter may name the request.
  add('step', 100, 'assistant-step', {
    status: 'settled', blocks: [{ kind: 'text', text: 'the indexed needle' }],
  })
  const node = chat.nodes.get('step')
  node.anchorSeq = 95
  node.readingSeq = 100
  const jump = bar.jumpToHit({ sessionId: 's', seq: 100, turn: 2, kind: 'assistant',
    query: 'needle', snippet: 'the indexed needle', matchStart: 12, matchLength: 6 })
  await waitForFind(() => calls.length > 0)
  assert.equal(calls[0].target.seq, 100, 'the settled position, not the streaming anchor')
  assert.equal(calls[0].target.key, 'step')
  assert.equal(calls[0].target.part, 'response')
  const row = mount('step', 'the indexed needle', 'response')
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
})

test('a folded reasoning part is requested by its own part and lands once its text renders', async (t) => {
  const { bar, calls, landedOn, requests, answer, mount, clicks, details } = withChatNavigation(multipleReasons(t))
  const jump = bar.jumpToHit({ sessionId: 's', seq: 120, turn: 2, kind: 'thinking',
    query: 'needle', snippet: 'second needle', matchStart: 7, matchLength: 6 })
  await waitForFind(() => calls.length > 0)
  assert.equal(calls[0].target.part, 'reasoning', 'a thinking hit names its own part')
  assert.equal(requests.length, 0)
  const row = details[0].owner.parentElement
  answer(row)
  await jump
  assert.deepEqual(clicks, ['two'], 'only the indexed reasoning block is opened')
  assert.equal(bar.getState().status, 'landed')
  assert.equal(landedOn(row), 1)
})

test('a hit inside a Turn longer than one page is paged first and never carries a turn sequence', async (t) => {
  const { bar, calls, requests, answer, mount, user, publishPage, session } = chatNavigationFixture(t)
  user('later', 600, 'another needle here')
  // The hit sits deep inside one long Turn: the window must be paged before any
  // store can name it, and the request carries no turn-sequence prefix.
  const loads = []
  session.loadThrough = (seq) => {
    loads.push(seq)
    user('target', seq, 'the indexed needle')
    publishPage(seq)
  }
  const jump = bar.jumpToHit({ sessionId: 's', seq: 50, turn: 1, kind: 'user',
    query: 'needle', snippet: 'the indexed needle', matchStart: 12, matchLength: 6 })
  await waitForFind(() => calls.length > 0)
  assert.deepEqual(loads, [50], 'the authorized paging loaded the exact target')
  assert.equal(requests.length, 0, 'no legacy reveal preceded the request')
  // A turn number is not a durable event sequence, so it must not reach the target.
  assert.equal(calls[0].target.turnSeq, undefined)
  assert.equal(calls[0].target.seq, 50)
  assert.equal(calls[0].target.key, 'target')
  const row = mount('target', 'the indexed needle')
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'landed')
  assert.equal(bar.getState().matches[bar.getState().currentIndex]?.row, row)
})

test('a Node withdrawn from the authorized store ends the jump instead of using the planned copy', async (t) => {
  const { bar, calls, landedCount, requests, answer, mount, withdrawNode, user } = chatNavigationFixture(t)
  user('target', 120, 'the indexed needle')
  const jump = bar.jumpToHit(liveNeedleHit)
  await waitForFind(() => calls.length > 0)
  const row = mount('target', 'the indexed needle')
  withdrawNode('target')
  answer(row)
  await jump
  assert.equal(bar.getState().status, 'idle', 'a withdrawn Node is not a landing')
  assert.equal(requests.length, 0, 'the legacy reveal must not stand in for it')
  assert.equal(landedCount(), 0, 'a withdrawn Node must not notify landing')
})

test('a tool sub-call replaced by a same-text sibling is no longer the indexed hit', async (t) => {
  const { bar, calls, landedCount, requests, answer, clicks, details, chat, replaceNode } =
    withChatNavigation(nestedBashCalls(t))
  const jump = bar.jumpToHit({ sessionId: 's', seq: 127, anchorSeq: 120, turn: 2, kind: 'tool',
    query: 'needle', snippet: 'output needle', matchStart: 7, matchLength: 6 })
  await waitForFind(() => calls.length > 0)
  assert.equal(calls[0].target.key, 'tool')
  // The authorized store now names the hit's sequence by another call id whose
  // text is identical, while the confirmed row still shows the old sub-call.
  const root = chat.nodes.get('tool').data.root
  replaceNode('tool', { data: { root: { ...root,
    subCalls: root.subCalls.map((call) => (call.seq === 127 ? { ...call, callId: 'other' } : call)) } } })
  answer(details[0].owner.parentElement)
  await jump
  assert.equal(bar.getState().status, 'idle', 'a same-text sibling is not the indexed sub-call')
  assert.deepEqual(clicks, [], 'no sibling disclosure may be opened')
  assert.equal(requests.length, 0, 'the legacy reveal must not stand in for it')
  assert.equal(landedCount(), 0, 'a replaced sub-call must not notify landing')
})
