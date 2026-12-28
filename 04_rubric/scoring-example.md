# 评分样例（作者自评，仅演示如何填表）

> 本样例来自本仓库参考成品在 2026-12-28 的实测（`verification/e2e-test.log`、`unit-test.log`、`oracle.log`），用于演示评分表怎么填；它不替代买家复评。

## 计分方式
- 24 条，每条权重 1；只判 PASS 或 FAIL，**没有部分分**；总分 = PASS 条数（满分 24）。
- 建议分组展示：视觉 8（V1.1–V4.2）、功能 8（F1.1–F4.2）、定量 8（Q1.1–Q4.2）。
- 评分表：`score_sheet.csv` 为 24 行空白模板；`score_sheet-sample.csv` 为下表机读版（全部 PASS）。

## 参考成品样例行（24/24 PASS）

| 条目 | 分组 | 判定点 | 权重 | 结果 | 首要证据 |
| --- | --- | --- | ---: | --- | --- |
| V1.1 | 视觉 | 桌面 1440×900 下九个页面无横向溢出、无区块遮挡 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（V1.1） |
| V1.2 | 视觉 | 移动 390×844 下九个页面无横向溢出，移动菜单可开合且不遮挡关闭按钮 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（V1.2） |
| V2.1 | 视觉 | 字号只取设计令牌 | 1 | PASS | 03_reference_app/tests/unit/tokens.test.ts |
| V2.2 | 视觉 | 颜色与间距只取设计令牌 | 1 | PASS | 03_reference_app/tests/unit/tokens.test.ts |
| V3.1 | 视觉 | 正文文本对比度 ≥ 4.5:1 | 1 | PASS | 04_rubric/oracle.py |
| V3.2 | 视觉 | 按钮、徽标与状态文本对比度 ≥ 4.5:1 | 1 | PASS | 04_rubric/oracle.py |
| V4.1 | 视觉 | 键盘焦点全程可见，跳过导航可用 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（V4.1） |
| V4.2 | 视觉 | 每个页面恰好一个 h1，标题层级不跳级 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（V4.2） |
| F1.1 | 功能 | 系列筛选支持多选并即时更新计数 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F1.1） |
| F1.2 | 功能 | 关键词叠加系列筛选即时更新且可清空/重置 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F1.2） |
| F2.1 | 功能 | 工况选型建议随工况变化，包含空态 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F2.1） |
| F2.2 | 功能 | 选型条件可回退到默认或场景初始值 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F2.2） |
| F3.1 | 功能 | 对照最多 3 款，第 4 款被拒，移除后可再添加 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F3.1） |
| F3.2 | 功能 | 第 4 款被拒时有可见、可读的错误提示 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F3.2） |
| F4.1 | 功能 | 询价清单跨页、跨刷新保留 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F4.1） |
| F4.2 | 功能 | 询价清单可增删、可清空，数量收敛在 1–99 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（F4.2） |
| Q1.1 | 定量 | 默认机型计数 18 与数据一致 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q1.1） |
| Q1.2 | 定量 | 默认系列计数 5 与各系列分布一致 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q1.2） |
| Q2.1 | 定量 | 组合工况筛选得到精确机型集合 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q2.1） |
| Q2.2 | 定量 | 单项条件集合精确且重置恢复全量 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q2.2） |
| Q3.1 | 定量 | 对照表数值与单位逐格等于产品目录口径 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q3.1） |
| Q3.2 | 定量 | 对照表公差、精度与环境字段逐格一致 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q3.2） |
| Q4.1 | 定量 | 询价留言 10–500 字边界与实时计数 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q4.1） |
| Q4.2 | 定量 | 空值、必填缺一、格式非法与越界均被拦截 | 1 | PASS | 03_reference_app/tests/e2e/site.spec.ts（Q4.2） |

**合计：视觉 8/8 + 功能 8/8 + 定量 8/8 = 24/24。**

## 隐藏/未运行时的记法
- 某条未执行或证据打不开：记 `UNVERIFIED` 并在备注写明原因，不计 PASS；最终结算时按 FAIL 或补测后重判。
- 只展示部分页面/部分用例覆盖：未覆盖到的条目同样不能记 PASS。
- 证据优先顺序：可复跑命令与退出码 > 机器可读日志（`ui-states.log`、`oracle.log`、`e2e-summary.json`）> 截图（只作画面佐证）。

## 负向样例（证明 rubric 会变红）
两条负向校验见 `04_rubric/negative-checks.md` 与 `verification/negative-checks.log`：
- N1：对照列表被错误地写成 4 款（第 4 款误入）→ 交叉判定 F3.1=FAIL；同时 F3.2（若提示缺失）也会 FAIL。
- N2：询价四项必填只填 3 项（缺询价说明）→ Q4.2=FAIL。

参考成品在同样两条负向输入上的真实行为：UI 端到端 `F3.1/F3.2` 与 `Q4.2` 全部 PASS（第 4 款确实被拒并出提示；缺必填确实被拦截）。

## 评分表填写示例（CSV 一行）
```
V1.1,visual,桌面 1440×900 下九个页面无横向溢出、无区块遮挡,1,PASS,03_reference_app/tests/e2e/site.spec.ts（V1.1）,已复跑 e2e 23/23
```
- `result` 只填 `PASS` / `FAIL` / `UNVERIFIED`；`examiner_note` 写复跑命令与看到的数字。
