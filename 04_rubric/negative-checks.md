# 负向校验（2 条）与正向对照

`04_rubric/oracle.py` 每次运行都会执行以下检查，并把结果写入 `verification/negative-checks.log`。负向校验的目的：证明同一条判定规则在错误产物上会判 FAIL，而不是只会全绿。

## N1 · 第 4 款误入对照 → F3.1 必须判 FAIL
- 规则：对照模型集合 `compareIds` 长度 ≤ 3 且无重复，才算 PASS；满 3 款后点击第 4 款必须保持原集合。
- 构造的错误产物：`compareIds = ["JCR-050", "JCR-070", "JCR-090", "JCR-110"]`（第 4 款 JCR-110 被误加入）。
- 判定函数 `negative_compare_fourth()`：`len(picked) <= 3 and 唯一` → PASS，否则 FAIL。
- 期望：**FAIL**。实际：**FAIL**（oracle 输出 `NEGATIVE CHECK 1 第4款误入对照 -> FAIL (expected FAIL)`）。
- 正向对照：`compareIds = ["JCR-070", "JCP-090", "JCB-220"]`（3 款、无重复）→ **PASS**（`POSITIVE CONTROL compare3=PASS`）。
- 对参考成品的真实行为验证在 e2e `F3.1` 与 `F3.2`：第 4 款点击后 `aria-pressed=false`、徽标仍 3/3、对照页列头不含 JCR-110、`role=alert` 文案精确。

## N2 · 询价必填缺一（只填 3/4） → Q4.2 必须判 FAIL
- 规则：公司、联系人、联系方式、询价说明四项必填全部通过且清单非空，才允许生成询价单；任一失败即拦截。
- 构造的错误产物：`{company:"霁川测试机械", name:"王工", contact:"wang@example.com", message:""}` + 清单 `[{modelId:"JCR-090", quantity:1}]`（缺询价说明）。
- 判定函数 `negative_inquiry_three_of_four()`：`validate_inquiry(values, items)` 返回空错误表 → PASS，否则 FAIL。
- 期望：**FAIL**。实际：**FAIL**（errors 仅含 `message`；oracle 输出 `NEGATIVE CHECK 2 询价必填缺一（缺询价说明） -> FAIL (expected FAIL)`）。
- 正向对照：四项填写完整、清单 1 项 → `validate_inquiry` 返回空 → **PASS**（`POSITIVE CONTROL inquiryComplete=PASS`）。
- 对参考成品的真实行为验证在 e2e `Q4.2`：空表单四项报错、只填 3 项仅报留言、焦点落到 `#inq-message`、不出现成功面板；空清单时 `err-items` 出现且焦点落到清单区。

## 运行与预期输出
```
python 04_rubric/oracle.py
# ...
# NEGATIVE CHECK 1 第4款误入对照 -> FAIL (expected FAIL)
# NEGATIVE CHECK 2 询价必填缺一（缺询价说明） -> FAIL (expected FAIL) errors=message
# POSITIVE CONTROL compare3=PASS inquiryComplete=PASS
# ORACLE_OK checks=28 failed=0
```
- `expected_metrics.json → negativeChecks` 记录 `compareFourthRejected=true`、`inquiryMissingRequiredFails=true`，oracle 会校验该字段等于复算结果。
- 若未来有人把规则改坏（例如允许第 4 款进入、或 `validate_inquiry` 对空留言返回无错误），oracle 会以 `negative.*` 检查失败并退出码 1。
