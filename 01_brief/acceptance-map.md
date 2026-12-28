# 验收映射 · 需求 → 实现 → 测试/截图/文件

## 一、买家 AC 1–5（逐字保留，顺序不变）

| AC | 买家原文 | 交付落点 | 可复跑证据 |
| --- | --- | --- | --- |
| AC1 | 一道完整的「企业官网·Visual Coding 网站开发·中等」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。 | 单一仓库 `jingchuan-corporate-site/`：`01_brief/`、`02_inputs/`、`03_reference_app/`、`04_rubric/`；`MANIFEST.md` 列全部文件、字节数与 SHA-256。 | `python tools/check_package.py` 输出 `PACKAGE_OK`；`verification/package-check.log`；`MANIFEST.md`；`tools/make_manifest.py`。 |
| AC2 | 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。 | React 18 + TypeScript + Vite 参考成品；9 个路由；本地 JSON 数据；`03_reference_app/README.md` 与根 `README.md` 给安装/启动/构建/预览/测试/审计/冷启动步骤。 | 干净 clone 冷启动日志 `verification/cold-start.log`；`verification/unit-test.log`（61 条通过）；`verification/e2e-test.log`（23 条通过，`E2E_OK`）；`verification/checks/ui-states.log`（72 行状态）；`verification/shots/*.png`（23 张）；`03_reference_app/README.md` 的逐条命令与预期输出。 |
| AC3 | rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。 | `04_rubric/rubric.yaml`：视觉 8（V1.1–V4.2）、功能 8（F1.1–F4.2）、定量 8（Q1.1–Q4.2），每条含 steps / expected / evidence / binary=PASS 或 FAIL、无部分分；`score_sheet.csv` 24 行空白评分表；`score_sheet-sample.csv` 24 条 PASS 样例；`oracle.py` 28 项检查 + 2 条负向校验 + 2 条正向对照；`expected_metrics.json` 为独立复算基准。 | `verification/oracle.log`（`ORACLE_OK checks=28 failed=0`）；`verification/negative-checks.log`（两条负向均 FAIL=预期，正向 PASS）；`04_rubric/scoring-example.md`；`04_rubric/negative-checks.md`；e2e 23 条逐条对应 rubric（见下表）。 |
| AC4 | 附素材来源与授权说明（覆盖训练并允许改写）。 | `05_sources/PROVENANCE.md`：逐项名称/作者/来源路径/许可证/授权范围/SHA-256；`05_sources/LICENSE-OWNER.md` 授权正文（AI 训练、评测、改写、再分发）；`05_sources/THIRD-PARTY.md` 依赖许可清单；`02_inputs/generate_catalog.py --seed 20261221` 生成产品目录；品牌/文案/案例/参数纯合成，无真实生产数据/凭证/隐私；设计稿与 SVG 自绘；代码自写 MIT。 | `tools/build_provenance.py` 生成并校验；`verification/package-check.log` 校验 PROVENANCE 哈希表与 MANIFEST 一致；`python 02_inputs/generate_catalog.py --seed 20261221 --check` 输出 `CATALOG_CHECK_OK`；`verification/oracle.log` 的 generator.seed 检查。 |
| AC5 | 属指定场景与题型，不与其他单重复。 | 企业官网（5 系列 18 机型、7 页 + 404、4 类页面内工具）；`01_brief/topic-uniqueness.md` 记录 2026-12-21 公开列表最近 100 条样本归类与关键词检索、与作者既往交付的区分、同题重交承诺；品牌/行业/目录/设计稿全部原创虚构。 | `01_brief/topic-uniqueness.md`；`01_brief/round-01/02/03` 三轮需求原文；`04_rubric/rubric.yaml` 场景字段 `企业官网 / medium`；`verification/package-check.log` 检查 brief 三件套存在。 |

## 二、三轮需求 → 页面/组件/测试

| 需求 | 页面/组件 | 自动化验证 | 截图/日志 |
| --- | --- | --- | --- |
| 第 1 轮：首页、产品中心、详情、行业、关于、联系 | `HomePage`、`ProductsPage`、`ProductDetailPage`、`IndustriesPage`、`AboutPage`、`InquiryPage`、`NotFoundPage`；`Header`/`Footer` | e2e V1.1/V1.2/V4.2/Q1.1/Q1.2；unit catalog.test.ts | `desktop-home.png`、`desktop-products-default.png`、`desktop-product-detail.png`、`desktop-industries.png`、`desktop-about.png` |
| 第 1 轮：令牌与本地数据 | `src/styles/tokens.css`（由 `design_tokens.json` 生成）、`src/lib/data.ts` | unit tokens.test.ts（8）、catalog.test.ts（13）；audit | `desktop-home.png` 的色板与字号；`design-board.png` |
| 第 2 轮 A：产品筛选与计数 | `ProductsPage`、`filter.ts`、`ProductCard` | e2e F1.1/F1.2/Q2.1/Q2.2；unit filter.test.ts（6） | `desktop-products-filtered.png`、`desktop-products-empty.png`、`mobile-products-filtered.png` |
| 第 2 轮 B：工况选型 | `SelectorPage`、`selection.ts`、`ProductCard`、`scenarios.json` | e2e F2.1/F2.2；unit selection.test.ts（17）；oracle selection/scenarios | `desktop-selector-default.png`、`desktop-selector-empty.png`、`mobile-selector.png` |
| 第 2 轮 C：机型对照 | `ComparePage`、`compare.ts`、`CompareBar`、`StoreContext`、`format.ts` | e2e F3.1/F3.2/Q3.1/Q3.2；unit compare.test.ts（5）；oracle compare.table | `desktop-compare-3.png`、`mobile-compare-3.png`、`mobile-footers-compare-bar.png` |
| 第 3 轮 D/E：询价清单与表单 | `InquiryPage`、`inquiry.ts`、`StoreContext`、`Toast` | e2e F4.1/F4.2/Q4.1/Q4.2；unit inquiry.test.ts（12）；oracle 负向 N2 | `desktop-inquiry-list.png`、`desktop-inquiry-validation.png`、`desktop-inquiry-success.png`、`mobile-inquiry.png` |
| 第 3 轮 F：无障碍与移动 | `global.css`、`Header`、`Layout`（skip-link）、各页标题 | e2e V1.1/V1.2/V2.1/V2.2/V4.1/V4.2/离线；unit tokens.test.ts | `mobile-menu-open.png`、`checks/ui-states.log`、`checks/capture.log` |
| 第 3 轮 G：rubric 与来源 | `04_rubric/*`、`05_sources/*`、`MANIFEST.md` | oracle.py 28 项 + 2 负向；tools/check_package.py；build_provenance.py | `verification/oracle.log`、`negative-checks.log`、`package-check.log` |

## 三、rubric 24 条 → 实现/证据

| 条目 | 判定点 | 实现位置 | 测试 / 日志 / 截图 |
| --- | --- | --- | --- |
| V1.1 | 桌面 1440×900 下九个页面无横向溢出、无区块遮挡 | Layout / global.css 响应式断点；九个路由 | e2e V1.1；shots/desktop-*.png；checks/ui-states.log |
| V1.2 | 移动 390×844 下九个页面无横向溢出，移动菜单可开合且不遮挡关闭按钮 | Header 移动菜单（aria-expanded / Escape 归还焦点）+ 390 断点 | e2e V1.2；shots/mobile-*.png；checks/ui-states.log |
| V2.1 | 字号只取设计令牌 | 02_inputs/design_tokens.json → src/styles/tokens.css（71 变量） | unit tokens.test.ts；audit token-only-css；e2e V2.1 |
| V2.2 | 颜色与间距只取设计令牌 | global.css 仅 var(--*)；audit.mjs 扫描 | unit tokens.test.ts；audit color-literals；e2e V2.2 |
| V3.1 | 正文文本对比度 ≥ 4.5:1 | design_tokens.json contrastPairs.body | oracle contrast.body；unit tokens.test.ts：5 个断言 |
| V3.2 | 按钮、徽标与状态文本对比度 ≥ 4.5:1 | design_tokens.json contrastPairs.ui | oracle contrast.ui；unit tokens.test.ts：5 个断言 |
| V4.1 | 键盘焦点全程可见，跳过导航可用 | global.css :focus-visible + .skip-link | e2e V4.1（2 页 × 20 停靠点）；ui-states.log |
| V4.2 | 每个页面恰好一个 h1，标题层级不跳级 | PageHeader / SectionIntro / card-title 标题层级 | e2e V4.2（9 页层级序列）；ui-states.log |
| F1.1 | 系列筛选支持多选并即时更新计数 | ProductsPage 系列 chips（aria-pressed）+ filterProducts | e2e F1.1；unit filter.test.ts |
| F1.2 | 关键词叠加系列筛选即时更新且可清空/重置 | ProductsPage 关键词/重置 + keywordMatches | e2e F1.2；unit filter.test.ts；expected_metrics.queries |
| F2.1 | 工况选型建议随工况变化，包含空态 | SelectorPage + selection.ts recommendModels / selectionReason | e2e F2.1；unit selection.test.ts 17 用例；oracle selection |
| F2.2 | 选型条件可回退到默认或场景初始值 | SelectorPage resetConditions + ?scenario 深链 | e2e F2.2；oracle scenarios.warehouse-conveyor |
| F3.1 | 对照最多 3 款，第 4 款被拒，移除后可再添加 | compare.ts toggleCompare（上限 3）+ StoreContext 持久化 | e2e F3.1；unit compare.test.ts 5 用例 |
| F3.2 | 第 4 款被拒时有可见、可读的错误提示 | Toast role=alert + copy.json limitNotice | e2e F3.2；checks/ui-states.log |
| F4.1 | 询价清单跨页、跨刷新保留 | StoreContext INQUIRY_STORAGE_KEY + InquiryPage 清单 | e2e F4.1；StoreContext 两个 localStorage key |
| F4.2 | 询价清单可增删、可清空，数量收敛在 1–99 | InquiryPage 增删/清空/validateQuantity 夹紧 | e2e F4.2；unit inquiry.test.ts 数量夹紧 |
| Q1.1 | 默认机型计数 18 与数据一致 | summarizeCatalog → HomePage 统计 + ProductsPage 计数 | e2e Q1.1；unit catalog.test.ts；oracle catalog/homepage |
| Q1.2 | 默认系列计数 5 与各系列分布一致 | catalog.series + seriesCounts → 系列 chips | e2e Q1.2；unit catalog.test.ts；oracle seriesCounts |
| Q2.1 | 组合工况筛选得到精确机型集合 | filterProducts（series/keyword/minTorque/minIp AND） | e2e Q2.1；unit filter.test.ts；oracle queries.q2_combined |
| Q2.2 | 单项条件集合精确且重置恢复全量 | filterProducts 单项 + filter-reset | e2e Q2.2；unit filter.test.ts；oracle queries |
| Q3.1 | 对照表数值与单位逐格等于产品目录口径 | format.ts COMPARE_FIELDS 前 7 行 + ComparePage | e2e Q3.1；oracle compare.table；shots/desktop-compare-3.png |
| Q3.2 | 对照表公差、精度与环境字段逐格一致 | COMPARE_FIELDS 后 7 行 + ComparePage | e2e Q3.2；oracle compare.table |
| Q4.1 | 询价留言 10–500 字边界与实时计数 | inquiry.ts validateInquiryForm + messageLength + InquiryPage 计数器 | e2e Q4.1；unit inquiry.test.ts 12 用例；shots/desktop-inquiry-validation.png |
| Q4.2 | 空值、必填缺一、格式非法与越界均被拦截 | validateInquiryForm + FOCUS_ORDER 聚焦 + 空清单拦截 | e2e Q4.2；unit inquiry.test.ts；oracle 负向校验 N2 |

## 四、证据清单（仓库相对路径）

- 单元测试：`03_reference_app/tests/unit/`（6 个文件，61 条）→ `verification/unit-test.log`。
- 端到端：`03_reference_app/tests/e2e/site.spec.ts`（Playwright 单测大纲，23 条用例逐条对应 rubric）与可执行脚本 `03_reference_app/scripts/e2e.mjs`（实际执行入口，`tests/e2e/site.spec.ts` 为同口径可读大纲）→ `verification/e2e-test.log`、`verification/e2e-summary.json`、`verification/checks/ui-states.log`。
- 截图：`verification/shots/`（23 张，桌面 1440×900 与移动 390×844、桌面全页 1 张）→ `verification/checks/capture.log`。
- 独立复算：`04_rubric/oracle.py` → `verification/oracle.log`、`verification/negative-checks.log`。
- 包检查：`tools/check_package.py` → `verification/package-check.log`（`PACKAGE_OK`）。
- 冷启动：`verification/cold-start.log`（干净 clone 中 `npm ci`、`npm test`、`npm run build`、`npm run audit`、`npm run e2e`、`oracle.py`、`check_package.py` 全部 EXIT=0）。
- 清单：`MANIFEST.md`（文件数、字节数、SHA-256）。

## 五、口径说明
- 本映射中的产品数字（18、5、4/4/3/3/4、3 款 Q2 集合、6 款关键词、8 款扭矩 ≥3000、推荐集合、对照格文本）均由 `04_rubric/oracle.py` 从 `02_inputs/products.json` 复算并与 `expected_metrics.json` 比对；页面测试直接引用同一份 `expected_metrics.json`，不另写期望数字。
- 单元测试 61 条 + 端到端 23 条 + oracle 28 项检查 + 反向对照 2 条 + 正向对照 2 条，合计为可复跑证据；图片只作画面佐证。
