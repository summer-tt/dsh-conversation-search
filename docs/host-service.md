# Host 半边实现说明（索引服务 + HTTP 路由）

对应任务：`task-3`（Host 索引/路由）、`task-6`（thinking 索引 + `kinds` 范围过滤）、`task-8`（默认排除 subagent 子会话命中）。契约以 `docs/api-contract.md` §2/§3 为准；本文件只记录实现结构、取舍与实测数据。

## 模块

| 文件 | 职责 |
| --- | --- |
| `index.js` | Host 入口：`export const inject = ['webServer']`、`export function apply(ctx)`。注册路由和 `conversationSearch` 服务，启动搜索子进程，卸载时注销路由并停止子进程。 |
| `lib/host/paths.js` | `$DSH_HOME` / sessions 根 / cache 根解析，索引文件路径，旧版本缓存清理（`pruneStaleCacheFiles`）。 |
| `lib/host/access.js` | loopback 围栏：`127/8`、`::1`、`::ffff:127/8`，其余 403。 |
| `lib/host/service.js` | `SearchService`：加载/首建/增量/重建、status、search/sessionHits/message、`kinds` 范围、subagent 默认排除、缓存落盘。纯 Node，可脱离 Cordis 测试。 |
| `lib/host/routes.js` | 5 条 `kind:'exact'` 路由 + 统一信封 + `kinds`/`includeSubagents` 参数解析 + 错误码映射；不依赖 Cordis，可单测。 |
| `tests/host-service.test.mjs` | `node:test`；临时 `DSH_HOME` + 现场构造的多帧 zstd 日志，不写真实 `~/.dsh`。 |

所有解码、事件投影（含 thinking）、规范化、匹配、snippet、缓存文档序列化均来自 `lib/search-core.js`；Host 层没有第二份实现。

## 常量（不导出 `Config`：纯 JS 无法 import schemastery）

`service.js` 导出并使用的默认值：

| 常量 | 值 |
| --- | --- |
| `DEFAULT_REFRESH_INTERVAL_MS` | 15000 |
| `DEFAULT_STALE_MS` | 5000 |
| `DEFAULT_SESSION_LIMIT` | 20 |
| `DEFAULT_HITS_PER_SESSION` | 50 |
| `DEFAULT_SESSION_HITS_CAP` | 500 |
| `DEFAULT_KINDS` | `['user', 'assistant']`（面板默认只搜用户提问 + 助手回复） |
| `INDEX_VERSION`（`search-core.js`） | 3 |

## 生命周期

Web Host 注册 HTTP 路由并管理搜索子进程。子进程加载缓存、定时刷新、执行查询和手动重建。Web Host 通过 IPC 传递调用参数和结果。插件卸载或重新挂载时停止旧子进程。单独修改已安装的子进程文件后，需重新挂载插件才能加载改动。

Web Host 最多同时跟踪 16 个搜索请求，单次 IPC 请求以 30 秒为限。子进程异常退出后，Host 最多连续重试三次。HTTP 请求不携带索引对象，单个 IPC 响应超过 128 MiB 时返回 `500 internal`。

- `start()` 优先读取分片缓存。缺少有效分片 manifest 时读取同版本单文件快照或从会话日志重建。
- `refresh()` 通过 `mtimeMs` 和 `size` 判断会话日志是否变化。并发刷新合并为一次，构建和刷新串行执行。
- `rebuild()` 从日志重新构建完整索引。旧内存索引在新索引发布前仍可查询。构建期间重复请求共用同一次重建。
- `stop()` 中止在途构建并等待当前操作结束。

## HTTP

`ctx.webServer.register({kind:'exact', path, handler})`，路径前缀 `/api/dsh-conversation-search`：

| 路由 | 说明 |
| --- | --- |
| `GET /status` | `{ok:true, ready, building, sessions, entries, chars, updatedAt, progress, cacheDir, error}`。`progress={done,total}` 仅构建中；`error` 只在有**不可恢复**的逐文件失败时非 null（撕裂尾/坏行属可恢复，只进 `lastScan`，不打扰面板）。 |
| `POST /rebuild` | `{ok:true, started:true}`，异步重建。 |
| `GET /search` | `q/caseSensitive/wholeWord/limit/kinds/includeSubagents`；`{ok:true, query, tookMs, totalSessions, truncated, results}`；未 ready → 503 `indexing`；空 q → 400 `empty-query`；非法/空 `kinds` → 400 `bad-kinds`。`includeSubagents` 默认 `0`。 |
| `GET /session` | `sessionId/q/.../kinds/includeSubagents`；单会话全部命中（≤500）；未知会话 404 `unknown-session`；非法 `kinds` 400 `bad-kinds`。`includeSubagents` 默认 `1`（显式 id 查询）。 |
| `GET /message` | `sessionId/seq`；命中返回 `{found:true,...,text}`，未命中 200 `{found:false,...}`；未知会话 404。同一 seq 的 assistant/thinking 记录返回主记录（assistant）。 |

hit 形状是契约字段：`{seq, anchorSeq, turn, kind, surface, time, snippet, matchStart, matchLength}`，`kind ∈ user|assistant|tool|thinking`。`anchorSeq` 按 surface 三态：`current` 取自身 `seq`；`log-only`（`tool/call`）取其后最近的 current surface `seq`；`shadowed` 一律 `null`（client 据此提示“该条已不在当前会话历史中”，不回溯）。

`kinds` 范围：Host 层把 `kinds=user,assistant,...` 解析成数组交给 `search-core.searchIndex`，过滤发生在命中计数/排序/截断之前；缺省用 `DEFAULT_KINDS`（`user,assistant`）；未知类型、非数组、显式空范围都抛 `HostSearchError{code:'bad-kinds'}` → HTTP 400。`thinking` 条目与其 assistant 消息共享 `seq/turn/anchorSeq`，默认不在面板范围里。

subagent 子会话：`search-core.isSubagentSession(meta)` 判 `parentSession` 非空或 `origin==='subagent'`；`/search` 默认排除（`includeSubagents:false`，过滤先于计数/排序/截断），`/session` 作为显式 id 查询默认包含。索引本身保留这些会话（`status.sessions` 计入），逐文件增量/缓存不受影响；`/message` 同样可按 id 命中。

所有响应 `cache-control: no-store`；非 loopback 请求 403。桌面 Electron 的渲染层 fetch 由主进程转发到本机 Host HTTP 端口（源码 `desktop-main.js` 的 `forwardWebRequest`），socket 地址也是 loopback，围栏成立。

## 缓存

加载分片和迁移旧快照时，先核对日志路径是否属于当前会话根目录。冷启动、增量刷新和手动重建共用 `updateIndexSteps`。每次扫描按目录发现的最高版本日志更新索引。即使原日志仍存在，复制缓存到另一个 Home 也不会把原 Home 的会话带入搜索结果。

读取子目录遇到 `EIO` 时，`status.error` 报告 `partial-index`。只有原路径仍位于当前会话根目录、项目和会话目录均为真实目录、日志仍为普通文件时，才沿用受影响的旧记录。未发现的文件若已删除、路径异常或被替换为符号链接，则移除旧记录。冷启动没有旧记录可用，若连根目录也无法读取，则报告 `build-failed`，不发布空缓存。

手动重建会重读所有发现的日志。单个日志的 `stat` 或读取操作遇到 `EIO` 时保留旧记录和原文件时间、大小，后续刷新可检测到追加内容。重建时无法解析的损坏日志仍会跳过。缺少 `id` 的日志统一使用去掉 `session-` 前缀的目录名。

`manifest.json` 保存会话文件的大小、修改时间和条目数量。`sessions/<id>.json` 保存每个会话的条目及定位元数据。正常增量刷新只写有变化的分片，再更新 manifest 和清理孤立分片。某个分片与 manifest 不一致时，从原始会话日志恢复该分片。同版本的旧 `index.v3.json` 只读，用于迁移和回退。启动时只删除版本号更低的旧快照。遇到更高版本的 manifest 或分片格式时，搜索仍使用内存索引，并保留磁盘缓存。

多个实例共享缓存时，每份内存索引都记录所依据的 manifest 文件标识。刷新或重建前，若磁盘标识已变化或无法确认，先重新载入通过当前会话根目录和分片校验的缓存。这样，其他实例在扫描开始前已发布的记录也能参与本次恢复。目录列举、日志元数据查询或日志读取出现 `EIO` 时，健康会话的更新仍可在内存中搜索，但本轮不替换磁盘快照。待写入的更新会在后续无 `EIO` 的扫描中重试。

多个进程共享缓存目录时，写入进程通过 Node 内置的 `node:sqlite` 对 `writer.sqlite` 获取独占文件锁，直到分片、manifest 和孤立分片清理全部完成。SQLite 不保存会话内容。进程退出时，操作系统释放文件锁。进程在写入首个分片前原子更新 `writing` 标记，记录索引版本和分片格式。若进程在更新 manifest 前退出，下一次写入会先检查标记。遇到更高版本或无法识别的标记时保留磁盘内容，遇到兼容版本或旧版空标记时重写所有分片。若无法获取文件锁，或扫描期间其他进程已替换 manifest，本次跳过写入，下次刷新重新扫描再尝试。运行时缺少 `node:sqlite` 时，搜索仍可用，但无法更新磁盘缓存。

标题按 `session/title`、首条当前用户消息、默认标题的顺序取值。真实标题事件随会话更新写入索引。

## 历史实现记录

3. **`status.error` 只报不可恢复失败**：`torn-tail`、`bad-jsonl` 是活跃会话的正常现象（写批窗口/崩溃尾），不抬成面板错误，避免常驻警告；它们记录在 `lastScan.issueCodes`。
4. **排序沿用 `search-core.searchIndex`**：按“会话内最新命中时间”倒序（契约 §2 原文），同时满足 Lead “用 searchIndex 结果” 的要求。
5. **`tool/call` 入索引**（`kind:'tool'`、`surface:'log-only'`、`anchorSeq` 指向其后 surface 节点），`assistant` 正文只取 `text` 块、`user/message` 只取 `source.kind==='user'`：均按更新后的契约 §3 / Lead 纠正执行，search-core 默认值即为该语义。
6. **`search.totalSessions` 是本次返回的会话数**（`searchIndex` 语义，`truncated` 表示还有更多）；面板按该值显示计数。
7. **多帧 zstd 一律逐帧解码**（2026-10-29 真机验证发现）：Node 26 的 `zstdDecompressSync` 会继续解串接帧，但 **Node 24（Electron 44 的 Host 运行时）解完第一帧就返回成功**，导致索引只剩首批事件、`entries=0` 类故障。`search-core.decodeSessionArtifact` 现在先扫帧表，仅单帧文件走 one-shot 快路径，多帧文件逐帧解码；索引版本因此升到 `v2`，旧缓存自动失效重建。
8. **`kinds` 默认值由 Host 决定**（task-6）：`search-core.searchIndex` 不传 `kinds` 时保持“不过滤”的通用语义；`SearchService.search/sessionHits` 才把缺省值补成 `DEFAULT_KINDS = ['user','assistant']`。这样核心函数对其它调用方无行为突变，面板默认范围在服务层统一。
9. **显式空 `kinds` 视为 `bad-kinds`**：`kinds=`（客户端漏传值）返回 400 而不是“0 结果”，避免把客户端 bug 伪装成“无命中”。

## task-6 变更记录（thinking 索引 + kinds 范围，2026-10-29）

- `lib/search-core.js`
  - `ENTRY_KINDS = ['user','assistant','tool','thinking']`；`INDEX_VERSION = 3`。
  - `extractEventTexts(event)` 新增：`assistant/message` 最多产出两条 entry——`assistant`（仅 `text` 块，与官方 `extractSessionEventText` 一致）+ `thinking`（仅 `reasoning` 块），两者共享 `seq/time/turn/surface/anchorSeq`；`extractEventText` 保留为“主条目”投影（assistant 优先，纯 reasoning 消息返回 thinking）。`includeReasoning: false` 恢复旧行为（不产 thinking）。
  - `reasoningText(content)` 导出，负责 reasoning 块的 `\n` 拼接。
  - `searchIndex(..., { kinds })`：在计数/排序/截断前按 `entry.kind` 过滤；未传不过滤。
  - 缓存：`kindToEventType('thinking') → 'assistant/message'`，thinking 条目可无损往返。
- `lib/host/service.js`：`DEFAULT_KINDS`、`normalizeKinds`（校验→`bad-kinds`）、search/sessionHits 传 `kinds` 并在 `/search` 的 `query` 回显生效范围。
- `lib/host/routes.js`：`/search`、`/session` 解析 `kinds=a,b` 参数；`bad-kinds` → HTTP 400。
- 旧 `index.v2.json` 缓存因版本号不符自动失效并全量重建；`paths.pruneStaleCacheFiles` 在启动时删除旧版本文件（新增测试覆盖）。
- 测试：search-core 41 条、host-service 37 条；新增 thinking 抽取/纯 reasoning 消息/kinds 过滤/默认范围/非法范围 400/旧缓存失效用例。

## task-8 变更记录（默认排除 subagent 子会话，2026-10-29）

真机验收：thinking 范围搜索「Let me」时前 20 个会话全是 subagent 子会话（`header.parentSession` / `origin:'subagent'`，目录名裸 uuid）。这些会话无法 `uiWorkspace.openSession(id)` 打开为主视图，点击跳转会显示旧会话并导致定位失败。此前已确认通用 `[aria-expanded=false]` 展开方案本身可行，跳转失败主因是落到了不可打开的会话。

- `lib/search-core.js`：新增导出 `isSubagentSession(meta)`（`parentSession` 非空或 `origin==='subagent'`）；`searchIndex(..., { includeSubagents = false })` 在会话循环最前面跳过 subagent 子会话，过滤先于计数/排序/截断（不影响 `entries`、`getEntry`、缓存与增量，索引体积不缩）。
- `lib/host/service.js`：`search()` 透传 `includeSubagents`（默认 false，`/search` 的 `query` 回显该开关）；`sessionHits()` 透传但**默认 true**——它只按显式 sessionId 查询（查找条补 snippet），"不能作为主视图打开"不影响按 id 取命中；需要与 /search 范围一致时可显式传 false。
- `lib/host/routes.js`：`/search` 解析 `includeSubagents=1/0`（缺省/非法 → false）；`/session` 缺省/非法 → true，`=0` 可排除。
- 测试：新增 search-core 子会话过滤（parentSession / origin 两种标记、includeSubagents 开关、条目仍可按 id 取）与 host-service 子会话用例（默认排除 / 显式包含 / 路由参数 / /session 默认包含 / /message 可用）；`apply` 路由断言改为"五条契约路由都在"以兼容开发期 selftest 路由。
- 实测（真实语料 41 会话）：默认搜索不再返回 subagent 子会话（本机约 8+ 个），点击命中均可作为主视图打开；索引与 `status.sessions` 仍含全部会话。

## 实测（真实语料，只读）

环境：macOS，Node v26.10.0，`~/.dsh/sessions` 全量 **41 个会话**（task-6 复测时点；会话在持续增长，故与 task-3 的 37 会话数字不可直接横比）。由于本会话的文件沙箱只允许写工作区/临时目录，实测缓存目录用 `/tmp/dcs-perf-cache`（只影响缓存位置，不影响索引/查询）。

索引构成（41 会话）：`user` 350 条 / 0.10 M 字符，`assistant` 449 条 / 0.55 M，`thinking` 2,720 条 / 7.08 M，`tool` 7,105 条 / 11.57 M，合计 10,624 entry / 19.3 M 字符。

| 指标 | 实测 |
| --- | --- |
| 冷启动（首建，含缓存落盘） | **1.39 s**（解码+抽取 1.14 s；仍远低于 ≤5 s） |
| 索引文件 | 25.4 MB；常驻 heap 增量 ≈68 MB（19.3 M 字符正文 + 匹配用折叠文本缓存），rss ≈244 MB |
| 默认范围查询「全家桶」（user+assistant） | **2.3 ms** 中位（4 会话 / 33 命中） |
| 默认范围查询「卸载」（两字） | **2.1 ms** 中位（6 会话 / 25 命中） |
| 默认范围查询「插件」 | 1.9 ms 中位（13 会话 / 168 命中） |
| 全范围查询（4 种 kind） | 30–36 ms 中位（最坏一档，仍 ≤100 ms） |
| 仅 thinking 查询 | 13–17 ms 中位 |
| 仅 tool 查询 | 15–17 ms 中位 |
| 无变化增量扫描 | **1.6 ms**（41/41 复用） |
| 单文件变化的增量（含重写 25.4 MB 缓存） | **≈186 ms**（重解析 1 个文件 ≈34 ms，其余为同步落盘） |
| 热启动（读 25.4 MB 缓存 + 增量） | **334 ms** |
| `/session` / `/message` | 0.1 ms 量级 |

冷启动 ≤5 s、单次两字中文查询 ≤100 ms 两项目标均满足。默认范围查询之所以比全范围快一个数量级：`searchIndex` 在算匹配文本之前先按 `kinds` 过滤，tool/thinking 这类大文本条目在默认面板范围里根本不参与扫描。

## 已知限制/风险

- **活会话 ≤200 ms 批窗口**：索引滞后于内存事件最多一个写批窗口；`/search` 的 5 s 扫描兜底覆盖“刚发的消息”，未做 `ctx.sessions` live 叠加。
- **缓存陈旧判据**只认 `mtimeMs+size`；同大小且 mtime 未变的原地改写不会被发现（官方日志只追加，不会发生）。
- **单文件缓存基线（迁移前）**：thinking 文本占本机索引字符的 37%（7.08 M）。单文件缓存 25 MB，任何会话变化都会在 refresh 链里同步重写一次（≈150 ms，每 15 s 至多一次；无变化仅 1.6 ms）。当前版本使用按会话分片的缓存，历史测量值仅供对照。
- **Electron 桌面路由可达性**依赖主进程把 `dsh-app://` 请求转发到 loopback HTTP（源码已确认）；若将来改成直接内部 dispatch，本插件路由需改用 `ctx.connection.fetch.register`。
- **Host 运行时是 Electron 的 Node**：本机 Desktop 0.2.1-rc.3 实为 Node 24.21（不是 CLI 的 Node 26）。任何只写 Node 26 才有的 API 的行为都必须在 Electron 运行时复核；本次多帧解码问题即由此暴露。
