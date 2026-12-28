# 输入素材与交互说明 · 霁川精密传动企业官网

本文件是参考成品与 rubric 共同遵守的规格：数据字段、筛选语义、选型规则、对照格式、询价校验、存储键与可测试锚点。`04_rubric/oracle.py` 按本文件独立复算，不导入 `03_reference_app` 的代码。

## 1. 数据文件
| 文件 | 内容 |
| --- | --- |
| `products.json` | 由 `generate_catalog.py --seed 20261221` 生成。`meta`（版本、seed、合成声明、modelCount=18、seriesCount=5、mountingLabels）、`series`（5 个：JCR/JCP/JCH/JCB/JCD）、`models`（18 个，按系列顺序排列）。 |
| `scenarios.json` | 5 个行业场景：slug、name、kicker、summary、challenge、metrics[3]、defaultConditions、focusTags。 |
| `copy.json` | 全站文案：brand、nav、home、productsPage、selectorPage、comparePage、inquiryPage、about、footer、notFound。 |
| `design_tokens.json` | 颜色 22、字号 9、字重 4、行高 4、间距 13、圆角 5、阴影 3、字体 2、边框 2、布局 5、焦点环 2、对比度核对对 21。 |

### 机型字段
`id`、`series`、`seriesName`、`name`、`tagline`、`description`、`ratedTorqueNm`、`ratio`、`inputSpeedRpm`、`outputSpeedRpm`、`ratedPowerKw`、`efficiencyPct`、`backlashArcmin`、`ipRating`、`tempMinC`、`tempMaxC`、`mountings[]`（foot/flange/shaft）、`weightKg`、`dimensionsMm{length,width,height}`、`dimensionsToleranceMm`、`noiseDb`、`leadTimeWeeks`、`foodGrade`、`tags[]`、`applications[]`、`manualLabel`、`catalogRef`。

- `outputSpeedRpm = round(inputSpeedRpm / ratio, 1)`（生成器计算并写入）。
- `catalogRef = "JC26-" + 两位序号 + "-" + sha256(seed + ":" + id)[:4]，同一 seed 逐字节可复现。
- 手册标签 `manualLabel` 是合成标签文本（页面不提供真实 PDF）。

## 2. 路由与组件
| 路由 | 组件 | 关键状态 |
| --- | --- | --- |
| `/` | `HomePage` | 统计数字来自 `summarizeCatalog` 与场景数；系列卡 link 带 `?series=` |
| `/products` | `ProductsPage` + `ProductCard` | `ProductFilter`；`?series=JCR,JCP` 初始读取 |
| `/products/:id` | `ProductDetailPage` | 未知 id → `NotFoundPage` |
| `/selector` | `SelectorPage` + `ProductCard` | `SelectionConditions`；`?scenario=<slug>` |
| `/industries` | `IndustriesPage` | 每个场景用 `recommendModels(catalog, defaultConditions)` 展示默认推荐 |
| `/compare` | `ComparePage` | 读取 `compareIds`；表头移除、清空、继续添加 |
| `/inquiry` | `InquiryPage` | 清单 + 表单 + 成功面板 + 直接联系 |
| `/about` | `AboutPage` | 静态合成内容 |
| `*` | `NotFoundPage` | 404 文案与返回产品中心 |

全局组件：`Layout`（skip-link、Header、main、Footer、CompareBar、Toast）、`Header`（桌面导航 + 对照/询价徽标 + 移动菜单）、`Footer`、`CompareBar`、`Toast`、`ProductCard`、`PageHeader`、`SectionIntro`、`HeroArt`、`LogoMark`、`Icons`。

## 3. 产品筛选语义（F1、Q2）
`ProductFilter = { series: string[], keyword: string, minTorqueNm: number|null, minIp: number|null, mounting: "any"|"foot"|"flange"|"shaft" }`，默认 `{[], "", null, null, "any"}`。全部条件为 AND；`series` 内为 OR；结果保持 `models` 数组顺序。
- **series**：非空时保留 `model.series ∈ series`。
- **keyword**：`keyword.trim().toLowerCase()` 为空则忽略；否则在 `[id, name, seriesName, ...tags].join(" ").toLowerCase()` 中做包含匹配。**不检索 description、tagline、applications**。
- **minTorqueNm**：保留 `ratedTorqueNm ≥ minTorqueNm`。
- **minIp**：`IPxx` 取 xx 数值比较，保留 `ipRank(model.ipRating) ≥ minIp`（IP66 > IP65 > IP55 > IP54）。
- **mounting**：非 any 时保留 `model.mountings` 包含该值。
- 页面：系列 chips 多选 aria-pressed；扭矩/IP 下拉选项值 `300/800/1500/3000/10000` 与 `54/55/65/66`；安装方式 `any/foot/flange/shaft`；`filter-reset` 回到默认并清 `?series`。
- `result-count` 文本「共 N 款机型」，`series-count` 文本「5 个系列」。

**Q2 验收样例**：`series=[JCR,JCP] AND keyword="输送" AND minTorqueNm=800 AND minIp=65` → `[JCR-090, JCR-110, JCP-090]`（3 款）。仅 keyword `"输送"` → `[JCR-050, JCR-070, JCR-090, JCR-110, JCP-090, JCB-220]`（6 款）。仅 `minTorqueNm=3000` → `[JCP-120, JCB-180, JCB-220, JCB-260, JCD-225, JCD-280, JCD-340, JCD-400]`（8 款）。全部见 `04_rubric/expected_metrics.json → queries`。

## 4. 工况选型规则（F2）
`SelectionConditions = { loadTorqueNm, serviceGrade: light|standard|heavy, outputSpeedRpm, environment: indoor|washdown|outdoor|corrosive|hightemp, mounting: any|foot|flange|shaft, noiseSensitive, foodContact }`。
- 默认：`{800, standard, 60, indoor, "any", false, false}`。
- 所需扭矩 `required = loadTorqueNm × 系数`；系数 light=1.0、standard=1.25、heavy=1.6。
- 候选必须同时满足：
  1. `ratedTorqueNm ≥ required`（浮点容差 1e-9）；
  2. `abs(outputSpeedRpm - target) / target ≤ 0.25`；
  3. environment：`washdown` 要求 `ipRank ≥ 65 且 foodGrade`；`outdoor` 要求 `ipRank ≥ 65`；`corrosive` 要求 `ipRank ≥ 66`；`hightemp` 要求 `tempMaxC ≥ 70`；`indoor` 无限制；
  4. `foodContact` 要求 `foodGrade`；`noiseSensitive` 要求 `noiseDb ≤ 68`；`mounting ≠ any` 要求 `mountings` 包含该值。
- 排序：`efficiencyPct` 降序 → 扭矩裕度 `ratedTorqueNm / required` 升序 → `weightKg` 升序 → `id` 升序；最多返回 3 款。
- 非法条件（负载/转速为空、≤0、NaN）不返回结果，表单给出 `role=alert` 错误提示；`required-torque` 展示计算式。
- 恢复默认：无场景参数时回到全局默认；`?scenario=<slug>` 时回到该场景的 `defaultConditions`。场景下拉切换会更新 URL 并重置条件。
- 验收样例（见 `expected_metrics.json → selection`）：默认 `[JCR-090, JCB-180]`；outdoor `[JCR-090]`；hightemp `[JCB-180]`；washdown `[JCR-090]`；corrosive `[]`；foodContact `[JCR-090]`；noiseSensitive `[JCR-090]`；负载 1200 常规 `[JCB-180]`；负载 300 重载 `[JCR-090, JCR-070, JCB-180]`；安装轴装 `[]`。
- 场景默认推荐（见 `expected_metrics.json → scenarios`）：warehouse-conveyor `[JCR-090, JCR-070, JCB-180]`；lithium-slurry `[JCP-120]`；food-filling `[JCP-060]`；port-conveyor `[JCD-340, JCD-280]`；municipal-water `[JCR-110, JCB-260, JCB-220]`。

## 5. 对照规则与格式（F3、Q3）
- `toggleCompare(current, id, validIds)`：已选则移除；未选且 `current.length < 3` 则加入；满 3 款返回 `rejected=true` 且列表不变；无效 id 忽略。
- 拒绝文案固定：`对照最多 3 款机型，请先移除一款后再添加`（`copy.json → comparePage.limitNotice`，Toast `role=alert`）。
- 对照页 14 行固定顺序：额定扭矩（N·m）、减速比（:1）、输出转速（r/min）、额定功率（kW）、传动效率（%）、重量（kg）、外形尺寸（长×宽×高，mm）、尺寸公差（±mm）、背隙（≤arcmin）、防护等级、工作温度（°C）、安装方式（底脚 / 法兰 / 轴装）、额定噪声（dB）、标准交期（周）。
- 格式函数（`src/lib/format.ts` 与 `oracle.py` 同规则）：扭矩 `整数 + " N·m"`；减速比 `toFixed(1)+":1"`；转速 `toFixed(1)+" r/min"`；功率 `toFixed(2)+" kW"`；效率 `toFixed(1)+"%"`；重量 `整数+" kg"`；尺寸 `"L × W × H mm"`；公差 `"±N mm"`；背隙 `"≤N arcmin"`；温度 `"min ~ max °C"`；噪声 `"N dB"`；交期 `"N 周"`。
- 对照样机（`expected_metrics.json → compare.sampleModels`）：`JCR-070, JCP-090, JCB-220`；每行 3 格期望文本见 `compare.table[].display`。

## 6. 询价清单与表单（F4、Q4）
- 存储键：对照 `jingchuan.compare.v1`（string[]）；询价 `jingchuan.inquiry.v1`（`{modelId, quantity}[]`）。读取时清洗：丢弃非数组/未知型号/重复项；对照截断到 3；数量夹紧到 1–99 整数。
- 加入询价：首次加入数量 1；已存在则保持幂等并提示。清单页可改数量、移除单款、清空全部；空态有去产品中心按钮。
- 校验（`src/lib/inquiry.ts` 与 `oracle.py` 同规则）：
  - 公司 `trim` 后 2–40 字；空 → 「请填写公司名称」；越界 → 「公司名称需为 2–40 个字（当前 N 个字）」。
  - 联系人 `trim` 后 2–20 字；空 → 「请填写联系人」；越界 → 「联系人需为 2–20 个字（当前 N 个字）」。
  - 联系方式 `trim` 后非空；邮箱正则 `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` 或电话正则 `^[0-9+\-\s]{7,20}$`；否则 → 「联系方式需为有效邮箱或 7–20 位电话」。
  - 询价说明按 `trim` 后字数：0 → 「请填写询价说明（10–500 字）」；1–9 → 「询价说明至少 10 个字（当前 N 个字）」；>500 → 「询价说明最多 500 个字（当前 N 个字）」；10–500 通过。
  - 清单为空 → 「请先添加至少 1 款机型到询价清单」。
- 提交失败：逐项 `role=alert` 错误；焦点顺序 `items → company → name → contact → message`（items 聚焦 `#inquiry-items-anchor`，其余 `#inq-<field>`）；不生成询价单。提交过至少一次后，错误随输入实时重算。
- 提交成功：本地生成 `JC-8位日期-4位随机流水` 单号（四位随机后缀）；摘要行：抬头、生成时间 `YYYY-MM-DD HH:mm`、公司、联系人、联系方式、`询价机型：`、逐项 `序号. 型号 系列全名 × 数量`、询价说明、注明「尚未发送」与 `sales@jingchuan.example`、1 个工作日回复。
- 成功面板动作：复制摘要（`navigator.clipboard.writeText`，不可用时提示手动复制）、`mailto:sales@jingchuan.example?subject=...&body=...`、修改后重新生成（只隐藏面板，保留清单与表单）。

## 7. 设计令牌与无障碍
- `design_tokens.json` 是唯一事实来源；`03_reference_app/scripts/sync-inputs.mjs` 生成 `src/styles/tokens.css`（71 个变量），`predev/prebuild/prepreview/pretest/pretypecheck/preaudit` 自动执行。
- `src/styles/global.css` 中 color/background-color/font-size/font-weight/line-height/gap/padding/margin/border-radius 声明只使用 `var(--*)` 或允许关键字；不允许 hex/rgb/hsl 字面量（`tokens.css` 与 `public/favicon.svg` 除外）。
- `:focus-visible` 全局 3px 实线 `--color-focus`（#14615C）+ 2px 偏移；`.skip-link` 首个 Tab 聚焦后进入视口。
- 标题：每页一个 h1；分区 h2；卡片/子项 h3；不跳级。
- 视口：`@media (max-width: 1023px)` 单列主布局；`(max-width: 900px)` 桌面导航隐藏、移动菜单显示；`(max-width: 767px)` 缩小字号与间距；`(max-width: 560px)` 头部收紧；`(max-width: 420px)` 隐藏品牌文字只留标识。
- 对比度核对对在 `design_tokens.json → contrastPairs`（body 11 对、ui 10 对），全部 ≥ 4.5:1。

## 8. 可测试锚点（data-testid）
`products`：`result-count`、`series-count`、`filter-keyword`、`filter-torque`、`filter-ip`、`filter-mounting`、`filter-reset`、`series-chip-<CODE>`、`product-card-<ID>`（带 `data-model-id`）、`compare-toggle-<ID>`、`inquiry-add-<ID>`、`products-empty`、`product-grid`。
`selector`：`cond-scenario`、`cond-loadTorque`、`cond-outputSpeed`、`cond-serviceGrade`、`cond-environment`、`cond-mounting`、`cond-noise`、`cond-food`、`cond-reset`、`cond-error`、`required-torque`、`recommendation-count`、`recommendation-list`、`recommendation-empty`、`recommendation-<ID>`（`data-model-id`）。
`detail`：`detail-compare-toggle`、`detail-inquiry-add`。
`compare`：`compare-table`、`compare-col-<ID>`、`compare-remove-<ID>`、`compare-cell-<field>-<ID>`、`compare-empty`、`compare-clear`；行 `tr[data-field=<field>]`。
`inquiry`：`inquiry-items`（`#inquiry-items-anchor`）、`inquiry-item-<ID>`、`qty-<ID>`、`inquiry-remove-<ID>`、`inquiry-clear`、`inquiry-empty`、`inq-company`、`inq-name`、`inq-contact`、`inq-message`、`message-counter`、`err-company`、`err-name`、`err-contact`、`err-message`、`err-items`、`inquiry-submit`、`inquiry-success`、`inquiry-summary`、`copy-summary`、`mailto-link`、`inquiry-edit`。
全局：`compare-badge`、`inquiry-badge`、`menu-toggle`、`toast`、`compare-bar`、`compare-bar-names`、`not-found`；首页 `home-<key>-count`（series/models/industries/response）。

## 9. 运行与自检
- `03_reference_app`：`npm ci` → `npm test`（vitest，61 条）→ `npm run build`（`tsc --noEmit && vite build`）→ `npm run e2e`（build + `scripts/e2e.mjs`，23 条）→ `npm run audit`（令牌同步、对比度、颜色字面量、非令牌样式、外部链接、标记词、四部分存在性）。`npm run shots` 重生成 `verification/shots/`；`npm run preview` 本地预览 4173 端口。
- 仓库根：`python 04_rubric/oracle.py`；`python tools/check_package.py`；`python 02_inputs/generate_catalog.py --seed 20261221 --check`；`python tools/make_manifest.py`；`python tools/build_provenance.py`。
- Playwright 浏览器：`playwright-core` 1.66.0 对应 Chromium 160（缓存 revision 1259）；新机器先 `npx playwright-core install chromium`。脚本默认使用回环地址，可用 `PW_HOST` / `PW_PORT` 覆盖。
