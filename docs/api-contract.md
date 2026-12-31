# 内部契约（Host API / 索引语义 / Client 分片）

本文件是 `dsh-conversation-search` 实现期的事实契约。实现方按此对齐，不要在代码里各自发明形状。

## 1. 包与文件布局

```
dsh-conversation-search/
  package.json            # bundle manifest（Lead 已写）
  cordis.patch.yml        # 单行 insert（Lead 已写）
  index.js                # Host 入口：export inject / apply（impl-host）
  lib/search-core.js      # 纯 Node 检索核心（recon-host）
  lib/host/*.js           # Host 服务、路由、访问控制（impl-host）
  client.js               # 构建产物：node build-client.mjs 生成（Lead 负责）
  client/src/10-shared.js # 共享运行时：DCS 命名空间（Lead 已写）
  client/src/20-search-panel.js  # 左侧栏搜索面板（impl-sidebar）
  client/src/25-history-paging.js # Session / Conversation 历史读取与分页（impl-findbar）
  client/src/27-virtual-chat.js   # 虚拟 Chat 的节点与座位读取（impl-findbar）
  client/src/28-chat-navigation.js # Chat 自带导航服务的命中判定（impl-findbar）
  client/src/30-find-bar.js      # 对话内浮动查找条 + 跳转引擎（impl-findbar）
  client/src/90-apply.js  # 工厂 apply()（Lead 已写）
  build-client.mjs        # 把 client/src/*.js 按文件名字典序拼成 client.js（Lead 已写）
  locale/{zh,en}.json     # 插件展示元数据（Lead 已写）
  icon.svg                # 插件图标（Lead 已写）
  tests/                  # node:test（impl-host / recon-host）
```

构建产物 `client.js` 是**单文件**：Client module 系统只服务一个 `./client` 导出，factory 内 `require` 只能取平台模块表（`react`、`react/jsx-runtime` 等基线）；**禁止**相对 import、禁止 import 任何 `@deepseek-ai/*`。

## 2. Host HTTP API

Host 用 `ctx.webServer.register({ kind:'exact', path, handler })` 注册路由；client 用 **document-relative** URL 访问（GUI 使用 `<base href="./">`）：

```js
fetch('api/dsh-conversation-search/search?...')   // 注意没有前导斜杠
```

统一响应信封：成功 `{ ok: true, ... }`；失败 `{ ok: false, error: { code, message } }` + 合适的 HTTP 状态码。client 的 `DCS.api` 已按此实现（失败会抛 `DcsApiError{code,message,status}`）。

访问控制：只允许 loopback（`127.0.0.1` / `::1` / `::ffff:127.0.0.1`），其它来源 403。

### GET /api/dsh-conversation-search/status

```json
{
  "ok": true,
  "ready": true,
  "building": false,
  "sessions": 34,
  "entries": 5231,
  "chars": 60696630,
  "updatedAt": 1793250325264,
  "progress": null,
  "cacheDir": "/Users/example/.dsh/cache/dsh-conversation-search",
  "error": null
}
```

- `ready`：首次建索引已完成（即使个别文件失败）。
- `building`：正在构建/重建；此时 `progress = { done, total }`。
- `error`：`{ code, message } | null`，描述上次构建的部分失败（例如个别文件解码失败），供面板提示。

### POST /api/dsh-conversation-search/rebuild

开始全量重建（异步）。已在校验/构建中时幂等返回。

```json
{ "ok": true, "started": true }
```

### GET /api/dsh-conversation-search/search

query：`q`（必填，非空）、`caseSensitive`（`1`/`0`）、`wholeWord`（`1`/`0`）、`limit`（会话条数上限，默认 20）、`kinds`（搜索范围，逗号分隔的条目类型；缺省 `user,assistant`；候选 `user|assistant|tool|thinking`）、`includeSubagents`（`1`/`0`，默认 `0`）。

```json
{
  "ok": true,
  "query": { "text": "全家桶", "caseSensitive": false, "wholeWord": false, "kinds": ["user", "assistant"], "includeSubagents": false },
  "tookMs": 14,
  "totalSessions": 3,
  "truncated": false,
  "results": [
    {
      "sessionId": "session-00000000-0000-4000-8000-000000000001",
      "title": "示例会话标题",
      "cwd": "/Users/example/projects/demo",
      "createdAt": 1793250325262,
      "updatedAt": 1793250325264,
      "hitCount": 4,
      "hitsTruncated": false,
      "hits": [
        {
          "seq": 123,
          "anchorSeq": 123,
          "turn": 3,
          "kind": "assistant",
          "surface": "current",
          "time": 1793250325264,
          "snippet": "…上下文 全家桶 上下文…",
          "matchStart": 8,
          "matchLength": 3
        }
      ]
    }
  ]
}
```

- `results` 按「本会话内最新命中时间」倒序；每个 session 的 `hits` 按 `seq` 升序，最多 50 条，`hitCount` 是全部命中数，`hitsTruncated` 表示是否被截断。
- `truncated` = 命中的会话总数超过 `limit`（面板据此提示缩小关键词）。
- `kinds` 是条目类型过滤（用户 / 助手 / 工具 / 思考 复选框）：在计数、会话排序与截断**之前**生效；缺省为 `user,assistant`（面板默认只搜用户提问 + 助手回复）；显式空范围或未知类型 → HTTP 400 `{ code:'bad-kinds' }`（不静默返回空结果）。
- `includeSubagents` 默认 `0`，排除 `origin` 为 `subagent`、`side` 的会话以及未记录 `origin` 但有 `parentSession` 的旧版子会话。`origin` 为 `rewind` 的会话可以在主视图中打开，即使记录了父会话也保留。过滤先于计数与截断。传 `1` 可显式包含子会话，非法值按默认 `0` 处理。
- `kind` ∈ `user | assistant | tool | thinking`。`thinking` 是 assistant 消息的 `reasoning` 块（见 §3），与它所属 assistant 条目共享 `seq/turn/anchorSeq`。
- 索引未 ready：HTTP 503 + `{ ok:false, error:{ code:'indexing', message } }`。
- `q` 去空白后为空：HTTP 400 + `{ ok:false, error:{ code:'empty-query' } }`。

### GET /api/dsh-conversation-search/session

query：`sessionId`、`q`、`caseSensitive`、`wholeWord`、`kinds`（同上；缺省 `user,assistant`）、`includeSubagents`（`1`/`0`，**默认 `1`**）。返回单个会话的全部命中（上限 500 条），供跳转后预填查找条：

```json
{ "ok": true, "sessionId": "...", "title": "...", "hitCount": 27, "hitsTruncated": false, "hits": [ /* 同上 hit 形状 */ ] }
```

- `/session` 按 id 查询，默认包含子代理和侧聊会话。传 `includeSubagents=0` 可与 `/search` 默认范围保持一致。
- 未知 session：HTTP 404 `{ ok:false, error:{ code:'unknown-session' } }`；非法 `kinds`：HTTP 400 `{ ok:false, error:{ code:'bad-kinds' } }`。

### GET /api/dsh-conversation-search/message

query：`sessionId`、`seq`。校验某条命中是否仍存在于索引/会话历史：

```json
{ "ok": true, "found": true, "sessionId": "...", "seq": 123, "turn": 3, "kind": "assistant", "time": 1793250325264, "text": "完整规范化文本" }
```

- 不存在：`200 { ok:true, found:false, sessionId, seq }`（这是正常结果，不是错误）。
- 未知 session：HTTP 404。
- 同一 `seq` 可能对应两条索引记录：`assistant`（消息正文）与 `thinking`（其 reasoning）。`/message` 返回**主记录**：assistant 条目（若该 assistant 消息只有 reasoning 没有正文，则返回 thinking 条目）。

## 3. 索引语义（Host）

数据源：`$DSH_HOME/sessions/<workspaceDir>/<sessionId>/session.v4.jsonl.zstd`（`$DSH_HOME` 默认 `~/.dsh`，环境变量可覆盖）。**只读**，绝不修改。

- 解码：**必须逐帧解码**。\n  - 文件是 zstd 帧串接；Node 26 的 `zlib.zstdDecompressSync(buffer)` 会继续解后续帧，但 **Node 24（Electron 44 的 Host 运行时）解完第一帧就返回成功**，一次性解码会静默丢掉后续所有事件（真机事故：索引只剩首批事件）。\n  - 正确做法（`lib/search-core.js` 已实现）：先 `scanZstdFrames(buffer)` 扫帧表；仅当「≤1 个完整帧且无撕裂尾」时走 one-shot 快路径，否则逐帧 `zstdDecompressSync(buffer.subarray(start,end))` 拼文本；撕裂尾用 `finishFlush: ZSTD_e_flush` 抢救完整行。\n  - 文件损坏/截断：跳过该文件并计入 `status.error`，不影响其它会话。
- 首行为 header：`{ type:'session', version:4, id, createdAt, cwd, isSeeded, delegationDepth, agentPreset }`。
- 索引版本：`INDEX_VERSION = 3`（v2：逐帧解码修复；v3：assistant 的 reasoning 改为独立 `thinking` 条目）。版本号同时是缓存文件名的一部分，旧版本缓存自动失效并由 Host 清理。
- 文本条目只取 **append-origin surface 事件**（`surfaceOp === 'append'`）与 **log-only 的 `tool/call`**；条目类型集合 `ENTRY_KINDS = ['user','assistant','tool','thinking']`：
  - `user/message` → `kind: 'user'`，文本 = `data.content` 中 `text` block 拼接；默认仅 `data.source.kind === 'user'`（排除 `compact-checkpoint` 等内部注入）。
  - `assistant/message` → 最多两条条目：
    - `kind: 'assistant'`，文本 = `data.message.content` 中 `text` block 拼接（**排除 reasoning / tool-call**，与官方 `extractSessionEventText` 一致）；
    - `kind: 'thinking'`，文本 = `data.message.content` 中 `reasoning` block 拼接（normalizeText 后）。reasoning 归属该 assistant 消息：两条条目共享 `seq / time / turn / surface / anchorSeq`，跳转落到同一条消息所在 turn；面板把「思考」作为独立搜索范围。
  - `tool/result` → `kind: 'tool'`，文本 = `data.message.content` 中 `text` block 拼接 + `data.error?.name/code`（若有）。
  - `tool/call`（log-only，无 surfaceOp）→ `kind: 'tool'`，文本 = `data.name + data.arguments`。
  - `system/message` / `developer/message` **不入索引**（不是人类 transcript）。
  - replacement 拷贝（`surfaceOp !== 'append'`）本身不入索引；被其 shadow 的原始 append 行仍保留入索引并标 `surface:'shadowed'`（见下"surface 三态"）。
- **surface 三态**（每条 index 记录都带）：
  - `current`：当前人类 transcript，可定位（`anchorSeq = seq`）。
  - `log-only`：仅日志事件（`tool/call`），渲染锚点取其后最近的 current surface seq（`anchorSeq`）。
  - `shadowed`：被压缩/裁剪替换掉的原始行，仍在日志里但 GUI 不再渲染该文本；**可被搜到**，点击时应提示"该条已不在当前会话历史中"（requirements §4.2），不回溯。
- `turn`：事件之前最近一次 `turn/start` 的 `data.turn`；事件自带 `data.turn` 时以自带为准（1 起）。
- `time`：事件 `time`。
- 文本规范化 `normalizeText`：统一换行（`\r\n?`→`\n`）、折叠空白、trim。与 `client/src/10-shared.js` 中 `dcsNormalizeText` **必须逐字一致**（注意：recon-host 的 `search-core.js` 是权威实现，client 侧共享函数以它为准，必要时以 search-core 为准调整 10-shared）。
- 标题：`session/title` 事件（取 seq 最大者）的 `data.title`；没有则用首条 `user/message` 文本截前 40 字；再没有用「未命名会话」。
- `updatedAt`：该会话所有事件 `time` 的最大值（无则文件 mtime）。`createdAt` 取 header。
- `sessionId`：header `id`，缺失时用目录名去掉 `session-` 前缀。
- 子代理和侧聊会话仍完整入索引，`status.sessions` 也计入。默认在 `searchIndex` 中按 `includeSubagents` 规则过滤，不影响 `/session`、`/message` 按 id 取数据。
- 搜索：对规范化文本做**子串扫描**（requirements §7），不建倒排索引、不依赖 sqlite。大小写不敏感 = 两侧 `toLocaleLowerCase()`；全词 = 命中两侧不是 `[\p{L}\p{N}_]`（或字符串边界）。查询可用 `kinds` 收窄条目类型（默认 `user,assistant`）；过滤先于命中计数/排序/截断；`includeSubagents` 默认关闭（见上）。
- 命中位置 `matchStart/matchLength` 是相对 `snippet` 的坐标（snippet 两侧各 60 字符，超出加 `…`）。
- 搜索子进程持有内存索引并执行查询，Web Host 通过 IPC 转发参数和结果。
- 索引缓存位于 `$DSH_HOME/cache/dsh-conversation-search/`。`manifest.json` 记录索引版本和会话文件元数据，`sessions/<id>.json` 存放每个会话的索引条目。按 `mtimeMs` 和 `size` 判断会话日志是否变化，只重新解析并写入变化的分片。分片与 manifest 均通过临时文件、同步落盘和 rename 替换。启动时校验缓存版本及分片元数据。损坏或中断写入的分片会从对应日志恢复。缺少有效 manifest 时可从当前版本的旧单文件快照迁移。索引写入只发生在缓存目录。
- 子进程每 15 秒刷新一次。搜索发现索引超过 5 秒未刷新时也会触发刷新。后台刷新或重建已在运行时，查询使用最近发布的完整内存索引。读取或写入单个大型分片时，请求可能要等到该步骤结束。
- 性能目标：首建 ≤ 5s（当前语料）、单次两字中文查询 ≤ 100ms。

## 4. Client 分片契约

`client/src/10-shared.js` 定义全局 `DCS`（同 factory 作用域内的 `const`，后续分片直接引用）：

| 成员 | 说明 |
| --- | --- |
| `DCS.NS` | locale namespace `'conversation-search'` |
| `DCS.LIMIT` / `DCS.SNIPPET_RADIUS` | 20 / 60 |
| `DCS.t(key, params)` | 已绑定 locale 的翻译函数（apply 中绑定） |
| `DCS.zh` / `DCS.en` | 字典；分片可 `Object.assign` 追加自己的 key（key 前缀区分） |
| `DCS.api` | `status/search/sessionHits/message/rebuild`，参数见上；失败抛 `DcsApiError` |
| `DCS.dom` | `flowCandidates() flowRoot() scrollRoot() rows() rowsForTurn(turn) isRendered() textNodes(root) rowOf(node) findAnchorByNeedle(needle) landRow(row) rowInPort(row) scrollRowIntoView(row) flashRow(row) conversationBox() isEditable(target) focus(el)`。`flowRoot()` 按**绘制面积**选可见会话的 transcript：GUI 会保留多个已加载会话的 view（隐藏、0 尺寸），DOM 顺序里第一个不一定是当前会话；`conversationBox()` 优先用 `[data-conversation-scroll]`（`conversation.view` slot wrapper 和 chat flow 都可能是 0 尺寸）。 |
| `DCS.sessions` | `currentSessionId(ctx) binding(ctx,id) waitForMainView(ctx,id,{timeoutMs,signal}) open(ctx,id)` |
| `DCS.createStore/useStore` | 极小 store + React hook |
| `DCS.normalizeText/collapseText/findMatches/foldCase/snippet` | 文本工具（`findMatches` 返回 `{start,length}[]`，支持 caseSensitive/wholeWord） |
| `DCS.injectStyles()` | 注入本插件样式表（apply 已调用） |
| `DCS.handlers` | 分片间回调：`jumpToHit(hit)`、`openFindBar(query,options)`、`toast({text,tone})`（由 find-bar 分片发布） |
| `DCS.log` | 带插件前缀的 console 包装 |
| `DCS.ctx` | apply 时注入的 client context |

跨分片约定：

- 面板分片点击结果 → `DCS.handlers.jumpToHit?.({ sessionId, seq, turn, kind, title, query, caseSensitive, wholeWord })`。
- 查找条分片负责实现 `jumpToHit`、`openFindBar`、`toast`，并在挂载时写入 `DCS.handlers`。
- 分片各自在 `DCS.startSearchPanel(ctx)` / `DCS.startFindBar(ctx)` 里注册 slot（`ctx.slots.inject` + `ctx.slots.register`），用 `ctx.effect` 清理监听器/观察器。
- 样式只允许 `--dsw-*` 主题 token；禁止写死颜色（`color-mix(... , transparent)` 与 token 结合可以）。样式字符串放各自分片的 `<style>` 注入或 `DCS_STYLES` 之外的局部 `<style>` React 元素。
- 所有用户可见文案走 `t()`；需要新 key 时在分片内 `Object.assign(DCS.zh, {...})` / `Object.assign(DCS.en, {...})`（key 加前缀，如 `panel.x` / `find.x`）。
- 禁止 import 任何 `@deepseek-ai/*`，禁止替换 app root，禁止向 `document.body` 追加节点。

## 5. 查找与定位

### 会话与授权

- `25-history-paging.js` 从主视图的 Session binding 读取 `session.getSnapshot()` 和 `eventSource`，从 `ctx.uiConversation.binding(binding).snapshot` 读取已组装的历史窗口与 `views.get('chat')`。`removed` 或历史状态 `unavailable` 时清除结果并中止定位。`cached` 只允许查找本地已加载内容。
- 虚拟滚动入口是当前 `[data-conversation-session]` 下的 `[data-chat-flow][data-chat-virtual="true"]`。入口上的 `data-chat-history-session`、`data-chat-history-binding`、`data-chat-history-epoch` 必须与主会话、Conversation 的 `history.bindingId` 和 Session、Conversation 双方的 `historyEpoch` 一致。标记不完整或过期时等待更新，不能据此读取其他会话或退回 DOM 匹配。
- 独立历史窗口的 `[data-chat-history-region][data-chat-virtual="true"]` 位于同一个会话容器，使用与主视图一致的三个历史标记。该元素的 `getChatHistoryRegion()` 同步返回 `{ sessionId, bindingId, historyEpoch, chat }`。只有身份与主视图一致时才使用 `chat`。返回 `undefined` 或窗口关闭后，停止使用这部分内容。
- 旧 Core 没有虚拟滚动标记，继续扫描已挂载行，并按序号、片段和折叠状态定位。有历史标记时仍须验证。没有历史标记的旧视图在撤权或切换历史后必须等旧根节点卸载。

### 查找条

- 仅在打开查找条且查询非空时扫描。`27-virtual-chat.js` 和 `30-find-bar.js` 按 `chat.order` 读取可见节点的消息、回复、思考与工具文本，跳过隐藏节点和思考签名。用节点键、分段和文本偏移标识命中，只给已经挂载的文本创建 `Range`。挂载和回收行不改变总数。
- 查找条先扫描已打开的历史窗口，再扫描主视图。同一节点键只计算一次，优先在历史窗口定位。选中主视图独有的命中时，Core 退出历史窗口。此后可用“上一个”继续查找更早的消息。
- 在当前范围没有更早命中时，“上一个”使用 `loadOlder()`。新 Core 在组装的节点快照上检查新增和变化的内容，旧 Core 等对应 DOM 更新。每轮最多 3 页或 2 秒，遇到最近命中即停止。未确认的页面不能推进游标。

### 侧栏与定位事件

1. `surface === 'shadowed'` 时提示目标已不在当前历史。其他命中先返回会话视图，必要时打开目标会话并等待它成为主视图。优先使用历史窗口中的目标节点。若未找到，按 `hit.anchorSeq ?? hit.seq` 检查主视图已加载范围，仅在目标更早且允许读取时调用 `loadThrough(seq)`。
2. 已加载范围覆盖目标后，`28-chat-navigation.js` 先判定这次命中能否通过 Chat 自带的 `chatNavigation` 服务精确表达，再决定走哪条定位路径；判定只做一次，之后不再改道。
3. 精确表达的条件：可选服务 `ctx.get('chatNavigation')` 存在、目标会话的 `variant === 'main'` 视图唯一且同时拥有主视图与已打开历史窗口这两个 transcript 根、恰好一个节点命名该命中，且该节点可见、持久位置是非负整数、携带命中类型读取的内容（助手命中需有回复，思考命中需有思考正文）。工具命中只由该行自身的子调用块按 `hit.seq` 命名，并且该序号上不能有两个不同 `callId` 的子调用；其他命中只由节点的持久位置命名，锚点不参与命名。用户命中用 `user`/`steering` 节点，助手与思考命中用 `assistant-step` 节点，工具命中用 `tool-call` 节点。`surface === 'log-only'`、类型不在四类之内、命中落在两个节点上、节点隐藏或仍在运行时不可精确表达。
4. 可以精确表达时，插件向该视图的 `seek(target, signal)` 发一次请求：`target` 为 `{ sessionId, seq, key, part? }`，`seq` 是节点自身的持久位置（`readingSeq`，缺省时取 `anchorSeq`），`key` 是节点键，`part` 只在思考命中时取 `reasoning`。命中自身的序号只用于挑选节点和节点内的分段，不写进 `target.seq`；`turn` 是轮次编号，不作为 `turnSeq` 传入。
5. 请求发出后不再派发 `dsh:chat-reveal`，也不再执行原有定位。视图返回 `null`、抛错或一直不返回时，本次定位按既有失败语义结束（`find.notFound` / `find.historyRetry`），不回退到旧路径。
6. 视图返回确认行后、展开详情前，以及最终高亮前，插件都要复核这次放置是否仍然成立：目标会话仍是主视图、应答的那个视图对象仍被服务发布、确认行仍连接且仍属于该视图、`data-chat-node-key` 与 `data-chat-reading-seq` 仍等于请求命名值、授权节点存储仍发布该节点且可见、持久位置未变、工具命中仍由同一 `callId` 的子调用命名。任一项失效即结束本次定位：查找条回到空闲，不提示失败、不派发旧事件、不发落地通知。
7. 复核通过后，插件只展开该行自身的折叠详情，核对索引文本是否已渲染。工具命中只解析到请求命名的那个子调用，同文兄弟不替代它。实际高亮落地时在确认行上派发一次冒泡的 `dsh:chat-search-landed`；Chat 通过该服务放置行时自身不发这个事件。定位滚动只走 `DCS.dom.revealRange`，不再触发第二次定位。
8. 两个授权节点存储（已打开历史窗口、主视图）都没有发布节点时，插件只继续等待，不派发 `dsh:chat-reveal`、不滚动；超过 `FIND_SEEK_PLAN_BUDGET_MS` 后改走旧路径。存储已发布但没有节点命中、命中落在两个节点上、节点隐藏或仍在运行时，直接走旧路径，从不调用该服务。
9. 没有 `chatNavigation` 服务的旧 Core 只走旧路径：虚拟 Chat 按序号和类型选择节点。目标行尚未挂载或位于折叠组内时，在目标所属的 `[data-chat-flow]` 或 `[data-chat-history-region]` 元素上派发冒泡的 `dsh:chat-reveal`。`detail` 包含 `key`、`sessionId`、`bindingId`、数字 `historyEpoch`、`signal` 和可选的 `groupPart`（`reasoning` 或 `response`），不携带查询词或正文。
10. Core 负责打开外层分组、挂载目标。插件核对 `data-chat-node-key`、`data-chat-reading-seq` 和 `data-chat-anchor-key`。分开的思考行使用 `JSON.stringify([key, 'reasoning'])`，回复行使用原键。同一节点内用原始块索引区分思考段落，用 `data-chat-call-id` 区分工具子调用。仅展开目标详情，依次调整内层滚动区域和会话视口，使高亮可见。工具预览缺少全文时可定位到工具行并提示打开详情。
11. 切换会话、替换 binding、历史代次变化、撤权、取消或关闭查找条时中止待处理的定位。已经发出的历史加载可能在后台完成，迟到的结果不能重新滚动或高亮。
