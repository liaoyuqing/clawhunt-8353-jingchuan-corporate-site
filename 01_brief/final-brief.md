# 最终需求基线（第 3 轮定稿） · 霁川精密传动企业官网

**场景与难度**：企业官网 · Visual Coding 网站开发 · 中等。 **品牌**：霁川精密传动（JICHUAN Precision Drives），完全虚构。

## 1. 一道完整题目包含的四部分
| 部分 | 路径 | 内容 |
| --- | --- | --- |
| 原始需求 | `01_brief/` | 3 轮甲方需求原文（round-01/02/03）+ 本最终基线 + acceptance-map + topic-uniqueness |
| 输入素材 | `02_inputs/` | `products.json`（5 系列 18 机型）、`scenarios.json`（5 行业场景）、`copy.json`、`design_tokens.json`、`generate_catalog.py --seed 20261221`、`brand/` 标识与色板、`mockups/` 8 张自绘 SVG + PNG、`component-interaction.md` |
| 参考成品 | `03_reference_app/` | React 18 + TypeScript + Vite 源码、61 条 vitest 单元测试、23 条 Playwright 端到端用例、9 个路由页面 |
| 验收 rubric | `04_rubric/` | `rubric.yaml`（24 条）、`score_sheet.csv`（空白评分表）、`score_sheet-sample.csv`、`oracle.py`、`expected_metrics.json`、`scoring-example.md`、`negative-checks.md` |

## 2. 必须实现的页面与能力
1. **首页** `/`：品牌叙事、关键数字（5 大系列 / 18 款机型 / 5 个行业场景 / 1 个工作日响应）、5 个系列入口、流程说明、行业入口、价值主张与 CTA。
2. **产品中心** `/products`：系列多选（OR）、关键词（型号/名称/系列名/标签，包含匹配，不区分大小写）、额定扭矩阈值、防护等级阈值、安装方式；全部条件 AND；计数与卡片即时更新；重置筛选；空态。
3. **产品详情** `/products/:id`：全量参数、尺寸公差、手册标签、典型应用、同系列机型；未知型号走 404 页。
4. **工况选型** `/selector`：8 项条件（负载扭矩、目标输出转速、工况等级、工作环境、安装方式、噪声敏感、食品接触、可选行业场景）；规则与排序见 `02_inputs/component-interaction.md`；结果附匹配理由；空态；恢复默认；场景深链 `?scenario=<slug>`。
5. **行业方案** `/industries`：5 个场景卡（摘要、难点、3 项指标、默认推荐机型、带参跳转选型）。
6. **机型对照** `/compare`：最多 3 款；14 行参数；移除、清空、继续添加；上限提示。
7. **联系与询价** `/inquiry`：清单增删改数量、四项必填校验、实时字数、本地生成询价单摘要、复制与 mailto；空清单拦截。
8. **关于我们** `/about`、**未知路由** 404。
9. 全局：页头（对照/询价徽标、移动菜单）、底部对照栏、Toast 提示、跳过导航链接、页脚。

## 3. 数据口径（唯一事实来源）
- 产品目录 `02_inputs/products.json` 由 `02_inputs/generate_catalog.py --seed 20261221` 生成；任何页面不得硬编码产品数值。
- 筛选、选型、对照格式、询价校验规则在 `04_rubric/oracle.py` 中独立复算，并与 `expected_metrics.json` 比对。
- 关键期望值：机型 18、系列 5（JCR 4 / JCP 4 / JCH 3 / JCB 3 / JCD 4）；默认选型 [JCR-090, JCB-180]；Q2 组合筛选 [JCR-090, JCR-110, JCP-090]；关键词“输送” 6 款；扭矩 ≥ 3000 N·m 8 款。

## 4. 视觉与无障碍基线
- 设计令牌：`02_inputs/design_tokens.json` → `03_reference_app/src/styles/tokens.css`（71 个 CSS 变量）。组件 CSS 不出现颜色字面量；字号/间距/圆角等声明全部 `var(--*)`。
- 对比度：正文 11 对最低 6.07:1；交互/状态 10 对最低 5.35:1（均 ≥ 4.5:1）。
- 1440×900 与 390×844 两视口均无横向溢出；页头/正文/页脚互不遮挡；底部对照栏不遮挡页脚文字。
- 键盘：跳过导航首个可聚焦且可见；全部停靠点 3px 实线焦点环；Escape 关闭移动菜单并归还焦点；每页唯一 h1 且不跳级。
- 仅系统字体栈，无外链字体、无跨源请求、无控制台错误。

## 5. 运行环境与命令
- Node ≥ 20（实测 v22.22.2）、npm（实测 11.12.1）；Python ≥ 3.9（oracle / 包检查仅用标准库；实测 3.11.9）。
- `cd 03_reference_app && npm ci && npm test && npm run build && npm run e2e && npm run audit`；交互调试 `npm run dev`，本地预览 `npm run preview`（端口 4173）。
- Playwright 使用 `playwright-core` 1.66.0（Chromium 160）；首次在新机器上需执行 `npx playwright-core install chromium`。
- `python 04_rubric/oracle.py`（输出 `ORACLE_OK`）、`python tools/check_package.py`（输出 `PACKAGE_OK`）。

## 6. 明确不做
- 真实后端、真实产品库/CRM、CMS、登录、支付、线上部署、多语言；不接任何在线接口或外部字体；不含真实生产数据、有效凭证、个人隐私或无权对外交付的第三方内容。

## 7. 验收
- 逐条见 `04_rubric/rubric.yaml`（24 条 PASS/FAIL）与 `04_rubric/scoring-example.md`。
- 需求到页面/组件/测试/截图的映射见 `01_brief/acceptance-map.md`。
