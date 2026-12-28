# 霁川精密传动企业官网参考成品（03_reference_app）

React 18 + TypeScript + Vite 单页应用。所有产品、场景与文案在构建时从仓库根 `../02_inputs/*.json` 打入本地包；运行时不发任何网络请求、不加载外部字体。Windows / macOS / Linux 均可运行。

## 环境

- Node ≥ 20（实测 v22.22.2）、npm（实测 11.12.1）。
- Python ≥ 3.9 仅用于仓库根的 oracle / 包检查，不参与前端运行。
- Playwright：`playwright-core` 1.66.0（Apache-2.0）驱动 Chromium 160；本机需已有对应浏览器，或首次执行 `npx playwright-core install chromium`（需网络，仅此一步）。

## 安装与命令

```powershell
cd 03_reference_app
npm ci                        # 按 package-lock.json 干净安装 104 个包（实测）
npm run dev                   # Vite 开发服务器；终端打印本地访问地址
npm test                      # vitest run：6 个文件 61 条通过，EXIT=0
npm run build                 # tsc --noEmit && vite build → dist/（JS ~240 kB / CSS ~37.6 kB）
npm run preview               # 预览 dist/，端口 4173，strictPort
npm run e2e                   # build + scripts/e2e.mjs：23 条通过，打印 E2E_OK，EXIT=0
npm run audit                 # scripts/audit.mjs：打印 AUDIT_OK，EXIT=0
npm run shots                 # build + scripts/capture.mjs：重写 ../verification/shots/*.png（23 张）
npm run typecheck             # 仅 tsc --noEmit
npm run sync:inputs           # 由 ../02_inputs/design_tokens.json 重生成 src/styles/tokens.css
```

- `predev/prebuild/prepreview/pretest/pretypecheck/preaudit` 会自动先跑 `scripts/sync-inputs.mjs`；令牌不同步时 `audit` 失败。
- `npm run e2e` 与 `npm run shots` 自带构建，并在随机可用端口上启动本地 preview（默认回环地址、端口 4188 / 4199；可用 `PW_HOST`、`PW_PORT` 覆盖）；无需手动先开 preview。
- 若 4173 被占用：`npx vite preview --port 4174 --strictPort`（或 `npm run preview -- --port 4174` 视 npm 参数透传而定，推荐前者）。
- 首次干净安装需访问 npm registry；之后运行与测试全部离线。

## 路由与页面

| 路由 | 页面 | 关键内容 |
| --- | --- | --- |
| `/` | 首页 | 品牌 Hero、4 个关键数字（5 大系列 / 18 款机型 / 5 个行业场景 / 1 个工作日响应）、5 个系列卡、流程、行业入口、价值主张、CTA |
| `/products` | 产品中心 | 左侧筛选面板（关键词、系列多选、扭矩、防护、安装方式、重置）；`?series=JCR` 可预置系列；产品卡 18 张；空态 |
| `/products/:id` | 产品详情 | 全量 15 项参数、尺寸公差、手册标签、典型应用、同系列机型、加入对照/询价；未知型号显示 404 |
| `/selector` | 工况选型 | 8 项条件 + 场景下拉；所需扭矩公式；最多 3 款推荐 + 逐项理由；空态；恢复默认/场景初始值；`?scenario=<slug>` |
| `/industries` | 行业方案 | 5 个场景（摘要、难点、3 项指标、默认推荐、按此工况试算链接） |
| `/compare` | 机型对照 | 最多 3 款 × 14 行；移除、清空、继续添加；空态 |
| `/inquiry` | 联系与询价 | 清单（数量/移除/清空/空态）、四项必填校验、实时字数、成功面板（摘要/复制/mailto/重新生成）、商务邮箱 |
| `/about` | 关于我们 | 品牌故事、价值观、发展历程、素材与合规声明 |
| `*` | 404 | 页面不存在 + 返回产品中心 |

全局：跳过导航链接（首个 Tab 可聚焦）、页头（桌面导航 + 移动菜单按钮 + 对照/询价徽标）、底部对照栏（固定底部）、Toast（错误 `role=alert`）、页脚。

## 目录

```text
03_reference_app/
├─ src/
│  ├─ main.tsx / App.tsx / vite-env.d.ts
│  ├─ lib/        types, data, filter, selection, compare, inquiry, format, storage
│  ├─ state/      StoreContext.tsx（对照与询价清单的本地存储 + Toast）
│  ├─ components/ Layout, Header, Footer, CompareBar, Toast, ProductCard, PageHeader, SectionIntro, HeroArt, Logo, Icons
│  ├─ pages/      Home, Products, ProductDetail, Selector, Industries, Compare, Inquiry, About, NotFound
│  └─ styles/     tokens.css（生成） + global.css（全部 var(--*)）
├─ scripts/       sync-inputs.mjs, audit.mjs, e2e.mjs, capture.mjs
├─ tests/unit/    6 个 vitest 文件（61 条）
├─ tests/e2e/     site.spec.ts（23 条用例大纲，对应 scripts/e2e.mjs）
├─ public/favicon.svg
├─ package.json / package-lock.json / tsconfig.json / vite.config.ts / vitest.config.ts / index.html
└─ README.md（本文件）
```

## 数据来源与规则

- `src/lib/data.ts` 直接 import `../../../02_inputs/products.json`、`scenarios.json`、`copy.json`（Vite 构建时打入；开发服务器通过 `server.fs.allow: [".."]` 读取）。
- 规则规格见 `../02_inputs/component-interaction.md`；复算脚本见 `../04_rubric/oracle.py`；期望值见 `../04_rubric/expected_metrics.json`。
- 筛选：`src/lib/filter.ts`；选型：`src/lib/selection.ts`；对照：`src/lib/compare.ts`；询价校验/摘要：`src/lib/inquiry.ts`；对照格式：`src/lib/format.ts`。

## 状态与持久化

| 键 | 值 | 说明 |
| --- | --- | --- |
| `jingchuan.compare.v1` | `string[]`（型号 id，≤3，去重） | 对照清单；读取时清洗未知/重复/超出项 |
| `jingchuan.inquiry.v1` | `{modelId, quantity}[]` | 询价清单；数量夹紧 1–99 整数、去重、去未知 |

- 写入用 `useEffect` 跟随状态；读取在 `StoreProvider` 初始化（`readJson` 容错）。
- `localStorage` 不可用（隐私模式/配额）时仅保留内存状态，不阻塞浏览与选型。
- 询价单提交成功后不写任何服务器；摘要只存在于 React 状态（刷新后消失，清单与表单仍在/清空由页面行为决定）。

## 无障碍与响应式

- `:focus-visible` 全局 3px 实线焦点环（`--color-focus`）+ 2px 偏移；skip-link 首个 Tab 可见；移动菜单 Escape 关闭并把焦点还给菜单按钮。
- 每页唯一 `h1`；`h2` 分区；`h3` 卡片/条目标题；标题不跳级。
- 令牌与对比度：`design_tokens.json` → `tokens.css`（71 变量）；正文 11 对最低 6.07:1，交互/状态 10 对最低 5.35:1（oracle 复算）。
- 断点：1023 / 900 / 767 / 560 / 420 px。1440×900 与 390×844 下 9 个路由页面级无横向溢出，页头/正文/页脚互不遮挡，底部对照栏不盖住页脚文字。

## 测试与预期输出

- `npm test`：`Test Files 6 passed (6)`、`Tests 61 passed (61)`；覆盖目录口径/筛选集合/选型规则/对照上限/询价校验与摘要/令牌与对比度。
- `npm run e2e`：23 条用例，打印 `PASS ...` 23 行、`E2E_SUMMARY total=23 passed=23 failed=0`、`E2E_OK`；同时写 `../verification/checks/ui-states.log`（72 行状态）与 `../verification/e2e-summary.json`。用例名与 rubric 条目一一对应（V1.1…Q4.2 + AC2 离线）。
- `npm run e2e` 断言每个页面 0 控制台错误、0 跨源请求；`page.on("request")` 与 `performance.getEntriesByType("resource")` 双重检查。
- `npm run audit`：输出 `AUDIT NOTES` 7 项与 `AUDIT_OK`；检查 token 同步、对比度、颜色字面量、非令牌样式、外部链接、标记词、四部分存在性。
- `npm run shots`：输出 23 行 `SHOT ...`、`CAPTURE_SUMMARY shots=23 consoleErrors=0`、`CAPTURE_OK`；每个截图同时记录 scrollWidth/innerWidth 并在溢出时失败。

## 故障排查

| 现象 | 处理 |
| --- | --- |
| `npm ci` 失败 | 确认 Node ≥ 20 与 registry 可达；锁文件与 `package.json` 必须同时使用，不要单独改版本 |
| `e2e` 报浏览器缺失 | 执行 `npx playwright-core install chromium`（只需一次） |
| 4188/4199 端口占用 | 设置 `PW_PORT=4288`（e2e）或 `PW_PORT=4299`（shots）后重跑，或关闭占用进程 |
| `preview` 报 4173 被占用 | `npx vite preview --port 4174 --strictPort` |
| `audit` 报 token-sync 失败 | 运行 `npm run sync:inputs`（不要手改 `tokens.css`） |
| 截图缺失/不是最新 | `npm run shots`（同时刷新 `../verification/checks/capture.log`） |
| 想从干净状态开始 | 删除 `node_modules/`、`dist/`，重新 `npm ci`；`npm run typecheck` 应无输出且 EXIT=0 |

## 明确不做

- 无后端、无真实产品库、无 CRM/CMS、无登录/支付、无多语言、无线上部署配置；不负责真实发送邮件或持久化询价单。
- 所有产品数据、行业场景与品牌内容为合成虚构，仅用于 Visual Coding 评测。
