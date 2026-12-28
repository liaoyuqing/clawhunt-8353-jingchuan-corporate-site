# 霁川精密传动企业官网 · Visual Coding 网站开发（企业官网 · 中等）题包

一个完整、可运行、可评分的 Visual Coding 出题交付：虚构中型精密传动设备厂商「霁川精密传动（JICHUAN Precision Drives）」企业官网，含工况选型、机型对照与询价清单联动。题目四部分齐全，附来源授权与全套验证证据。全部品牌、文案、产品与设计稿均为原创合成虚构内容，不对应任何真实企业、产品或客户。

## 一眼看懂

| 项目 | 内容 |
| --- | --- |
| 场景 / 难度 | 企业官网 / 中等 |
| 四部分 | `01_brief/` 原始需求（3 轮演进） · `02_inputs/` 输入素材 · `03_reference_app/` 参考成品 · `04_rubric/` 验收 rubric |
| 额外部分 | `05_sources/` 来源与授权 · `verification/` 证据 · `tools/` 复现脚本 · `MANIFEST.md` 清单 |
| 数据规模 | 5 个系列、18 款机型；5 个行业场景；21 组对比度核对对；71 个 CSS 令牌变量 |
| 参考成品 | React 18.3.1 + TypeScript 5.9 + Vite 5.4.21 + react-router-dom 6.30；9 个路由页面 |
| 测试与证据 | 61 条 vitest 单元测试；23 条 Playwright 端到端用例（Chromium 无头）；23 张截图；oracle 28 项复算 + 2 条负向校验 + 2 条正向对照 |
| rubric | 24 条（视觉 8 / 功能 8 / 定量 8），每条只判 PASS/FAIL、无部分分 |
| 本地实测结果 | 单元 61/61、e2e 23/23（`E2E_OK`）、`AUDIT_OK`、`ORACLE_OK checks=28 failed=0`、`PACKAGE_OK` |

## 目录结构

```text
jingchuan-corporate-site/
├─ README.md                     本文件
├─ MANIFEST.md                   四部分清单、文件数/字节数/逐文件 SHA-256
├─ LICENSE                       MIT（代码）
├─ LICENSE-OWNER.md              项目合成素材授权 1.0（明确含 AI 训练/评测/改写/再分发）
├─ 01_brief/                     3 轮需求原文 + final-brief + acceptance-map + topic-uniqueness
├─ 02_inputs/                    products/scenarios/copy/design_tokens、生成器、component-interaction、brand/、mockups/
├─ 03_reference_app/             React + TypeScript + Vite 完整源码、测试、脚本、README
├─ 04_rubric/                    rubric.yaml、score_sheet*.csv、oracle.py、expected_metrics.json、scoring-example.md、negative-checks.md
├─ 05_sources/                   PROVENANCE.md / provenance.json / LICENSE-OWNER.md / THIRD-PARTY.md
├─ tools/                        check_package / make_manifest / build_provenance / build_third_party / make_mockups / make_brand / render_mockups
└─ verification/                 冷启动、单元、e2e、audit、oracle、负向校验、包检查日志；checks/ 状态日志；shots/ 23 张截图
```

## 快速开始（干净环境）

环境：Node ≥ 20（实测 v22.22.2）、npm（实测 11.12.1）、Python ≥ 3.9（实测 3.11.9，仅标准库）、git。Playwright 使用 `playwright-core` 1.66.0 与 Chromium 160（本机缓存 revision 1259）；新机器首次需执行 `npx playwright-core install chromium`。

```powershell
git clone <本仓库公开地址> jingchuan-corporate-site
cd jingchuan-corporate-site
python 02_inputs/generate_catalog.py --seed 20261221 --check     # CATALOG_CHECK_OK，同一 seed 逐字节可复现
python 04_rubric/oracle.py                                        # ORACLE_OK checks=28 failed=0
cd 03_reference_app
npm ci
npm test                                                          # Test Files 6 passed / Tests 61 passed
npm run build                                                     # tsc --noEmit 通过，vite build 产出 dist/
npm run audit                                                     # AUDIT_OK
npm run e2e                                                       # 23/23，E2E_OK（先 build 再起本地 preview）
cd ..
python tools/check_package.py                                     # PACKAGE_OK
```

- 交互调试：`cd 03_reference_app && npm run dev`（终端打印本地访问地址；本文不写出回环地址字面量）。
- 本地预览生产包：`cd 03_reference_app && npm run preview`，端口 4173；若被占用，改用 `npx vite preview --port 4174 --strictPort`。
- 重新生成截图（会重写 `verification/shots/` 与 `verification/checks/capture.log`）：`cd 03_reference_app && npm run shots`。
- 上述命令的完整真实输出见 `verification/`：`cold-start.log`、`unit-test.log`、`e2e-test.log`、`audit.log`、`oracle.log`、`negative-checks.log`、`package-check.log`、`checks/ui-states.log`、`checks/capture.log`。

## 参考成品是什么

9 个路由页面：`/` 首页、`/products` 产品中心、`/products/:id` 产品详情、`/selector` 工况选型、`/industries` 行业方案、`/compare` 机型对照、`/inquiry` 联系与询价、`/about` 关于我们、未知路由 404。核心交互：

1. **筛选**：系列多选（OR）× 关键词（型号/名称/系列名/标签包含匹配）× 额定扭矩阈值 × 防护等级阈值 × 安装方式，全部 AND；计数与卡片即时更新。
2. **工况选型**：负载扭矩 × 工况系数（1.0/1.25/1.6）→ 所需扭矩；输出转速 ±25% 窗口；环境（室内/食品冲洗/户外/腐蚀/高温）与食品接触、噪声、安装方式过滤；按效率、扭矩裕度、重量、型号排序取前 3；附匹配理由与空态；可恢复默认或场景初始值。
3. **对照**：最多 3 款；第 4 款被拒并给出 `role=alert` 提示；14 行参数按统一格式从 `products.json` 生成。
4. **询价**：清单跨页/跨刷新保留（localStorage 两个键）；数量夹紧 1–99；公司/联系人/联系方式/询价说明（10–500 字）四项校验；通过后在本地生成 `JC-8位日期-4位随机流水` 询价单摘要，可复制或用邮件应用发送。

规则细节（字段、筛选语义、选型公式、格式函数、校验正则、testid 锚点）见 `02_inputs/component-interaction.md`；每条规则在 `04_rubric/oracle.py` 有独立的 Python 复算。

## 24 条 rubric 摘要

| 分组 | 条目 | 判定点 |
| --- | --- | --- |
| 视觉 8 | V1.1 / V1.2 | 1440×900 与 390×844 九个页面无横向溢出、无区块遮挡；移动菜单可开合、Escape 归还焦点 |
| | V2.1 / V2.2 | 字号、颜色、间距、圆角、字重、行高只取设计令牌；组件 CSS 无颜色字面量 |
| | V3.1 / V3.2 | 正文 11 对对比度 ≥ 4.5:1（最低 6.07）；交互/状态 10 对 ≥ 4.5:1（最低 5.35） |
| | V4.1 / V4.2 | 键盘焦点 3px 实线可见、skip-link 首停靠；每页恰好一个 h1 且不跳级 |
| 功能 8 | F1.1 / F1.2 | 系列多选即时计数（18→8→4）；关键词叠加（JCR+JCP+输送 = 5）与清空/重置 |
| | F2.1 / F2.2 | 工况变化推荐随之变化并覆盖空态；恢复默认/场景初始值 |
| | F3.1 / F3.2 | 对照最多 3 款、第 4 款被拒、移除后可加；被拒时 `role=alert` 文案精确 |
| | F4.1 / F4.2 | 询价清单跨页跨刷新保留；增删/清空/数量夹紧 1–99 |
| 定量 8 | Q1.1 / Q1.2 | 18 款机型、5 个系列、各系列 4/4/3/3/4 与 expected_metrics 一致 |
| | Q2.1 / Q2.2 | 组合筛选 `[JCR-090, JCR-110, JCP-090]`；单项关键词 6 款、扭矩 ≥3000 为 8 款、重置 18 款 |
| | Q3.1 / Q3.2 | 对照表 14 行 × 3 列逐格文本等于 oracle 口径（数值/单位 7 行 + 公差/精度/环境 7 行） |
| | Q4.1 / Q4.2 | 留言 9 拒/10 过/500 过/501 拒；空值、必填缺一、格式非法、空清单全部拦截且焦点正确 |

每条 rubric 的 steps / expected / evidence 全文见 `04_rubric/rubric.yaml`；作者自评样例 24/24 见 `04_rubric/scoring-example.md`；两条负向校验（第 4 款误入对照、必填缺一）见 `04_rubric/negative-checks.md`。

## 输入素材与复现

- 产品目录：`python 02_inputs/generate_catalog.py --seed 20261221`（默认输出 `02_inputs/products.json`，`--check` 逐字节核对现有文件）。18 个机型、5 个系列；生成器内含全部合成参数表，seed 决定 `catalogRef` 的四位十六进制后缀。
- 设计令牌：`02_inputs/design_tokens.json` 是唯一事实来源；`03_reference_app/scripts/sync-inputs.mjs` 生成 `src/styles/tokens.css`（71 个变量），在 `dev/build/preview/test/typecheck/audit` 前自动执行。
- 设计稿：`python tools/make_mockups.py`（8 张 SVG 线框稿）→ `node tools/render_mockups.mjs`（按原尺寸渲染 PNG）；`python tools/make_brand.py`（4 个品牌 SVG）。PNG 与 SVG 已随包提交，无需重跑。
- 来源与授权：`python tools/build_provenance.py` 生成 `05_sources/PROVENANCE.md` 与 `provenance.json`（逐文件名称/作者/路径/许可/授权范围/SHA-256）；`python tools/build_third_party.py` 生成 `05_sources/THIRD-PARTY.md`（151 个 lockfile 条目）。
- 清单：`python tools/make_manifest.py` 生成 `MANIFEST.md`（排除 `.git`、`node_modules`、`dist`、测试产物、自身与运行期日志）。
- 包自检：`python tools/check_package.py` 校验四部分存在性、MANIFEST 全部哈希与字节数、rubric 24 条结构与 evidence 路径、来源表哈希、日志标记、截图数量、生成器与 oracle 交叉复核、凭据/标记词卫生扫描；通过打印 `PACKAGE_OK`。

## 来源与授权（摘要）

- 品牌、文案、产品目录、行业场景、设计稿、SVG 图标、rubric 与文档均为本项目原创合成虚构内容，不含真实生产数据、有效凭证、个人隐私或无权对外交付的第三方内容。
- `05_sources/LICENSE-OWNER.md`（项目合成素材授权 1.0）：明确授权用于 AI 模型训练、微调、评测与基准构建，允许改写、加工、再分发与再许可，无需署名。
- 参考成品代码为 MIT（根目录 `LICENSE`）。
- 直接依赖（react、react-dom、react-router-dom、@types/*、@vitejs/plugin-react、playwright-core、typescript、vite、vitest）均为 MIT 或 Apache-2.0；151 个 lockfile 条目的传递依赖许可为 MIT 139 / Apache-2.0 4 / ISC 6 / BSD-3-Clause 1 / CC-BY-4.0 1（后者仅 `caniuse-lite` 浏览器数据），全部为宽松许可，逐包见 `05_sources/THIRD-PARTY.md`。
- 未使用外部图片、外部字体文件、图标库、在线接口或购买素材；字体栈只引用系统字体名称。

## 已知边界（如实说明）

- 无真实后端、无 CRM、无 CMS、无登录/支付；询价单只在浏览器本地生成，不发送、不持久化到服务器。邮件动作只生成 `mailto:` 链接，是否发送取决于本机邮件客户端。
- 未提供线上部署地址；交付形态为公开源码仓库 + 本地可运行参考成品（可 `npm run build` 出静态站点）。
- 自动化浏览器验证使用 Chromium 160（Playwright 1.66.0），未在 Firefox/WebKit 实跑；响应式断点为 1023/900/767/560/420 px。
- 可选依赖中的其他平台二进制（esbuild/rollup 的 darwin/linux 等）只出现在 lockfile，本机未安装；换平台 `npm ci` 会按 lockfile 安装对应包。
- `manualLabel` 是合成的手册标签文本，不附带真实 PDF；产品参数全部虚构，仅用于选型规则与评测。
- `verification/shots/` 的截图与日志由无头 Chromium 生成；图片只作画面佐证，判定以 `checks/ui-states.log`、`e2e-summary.json` 与 `oracle.log` 等机器可读结果为准。

## 复现提示

- 任何 `npm` 命令在 `03_reference_app/` 下执行；`python` 命令在仓库根执行。
- 重新生成证据的顺序：`npm test` → `npm run e2e` → `npm run audit` → `npm run shots` → `python 04_rubric/oracle.py`（日志重定向到 `verification/`）→ `python tools/build_provenance.py` → `python tools/make_manifest.py` → `python tools/check_package.py`。
- `MANIFEST.md` 不包含自身与运行期日志（`verification/` 下的 `.log`、`e2e-summary.json`、`checks/*.log`）；这些日志的必需标记由 `tools/check_package.py` 校验，截图 PNG 已纳入清单。`PROVENANCE.md` 不包含自身、`provenance.json`、`MANIFEST.md` 与同样的运行期日志。
- 公开仓库若需匿名复核：GitHub 仓库页面与文件页可直接读取，正文与交付材料以 `blob` 相对路径引用，不使用 raw 域名。
