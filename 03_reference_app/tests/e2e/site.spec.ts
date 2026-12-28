// 端到端用例大纲（可读规格）。实际执行脚本为 scripts/e2e.mjs（playwright-core 直跑，无需测试框架）。
// 本文件不参与 vitest（vitest.config.ts 只包含 tests/unit/**），仅用于对照 rubric 与脚本用例的映射。
// 每条用例名与 scripts/e2e.mjs 中的 test(...) 名称一致；运行：cd 03_reference_app && npm run e2e。

export const E2E_SPEC = [
  { id: "V1.1", name: "桌面 1440x900 九个页面无溢出与遮挡", assertions: ["scrollWidth<=innerWidth", "header/main/footer 边界不重叠", "compare-bar 不溢出视口", "compare-bar 不遮挡页脚最后一行"] },
  { id: "V1.2", name: "移动 390x844 九个页面、移动菜单开合与焦点归还", assertions: ["同 V1.1 边界检查", "菜单链接全部在视口内", "关闭按钮可见", "Escape 关闭并归还焦点"] },
  { id: "V2.1", name: "字号只取 tokens（computed 抽查）", assertions: ["body 16px", "h1 36px", "按钮 14px", "提示/徽标 12px", "卡片标题 18px"] },
  { id: "V2.2", name: "颜色与间距只取 tokens（computed 抽查）", assertions: ["卡片 padding 24px", "网格 gap 20px", "选中 chip 背景 brand-700", "主按钮背景 brand-700 / 文字 paper", "正文 ink-900"] },
  { id: "V4.1", name: "键盘焦点可见（20 个 Tab 停靠点 × 2 页面）", assertions: ["首停靠 skip-link 可见", "全部 outline 3px solid", "20 停靠点均在可交互元素上"] },
  { id: "V4.2", name: "九个页面恰好一个 h1 且标题层级不跳级", assertions: ["h1 数量=1", "首个标题为 h1", "相邻层级递增不超过 1"] },
  { id: "F1.1", name: "系列多选即时更新计数", assertions: ["18 → JCR+JCP 8 → 仅 JCP 4", "aria-pressed 同步", "型号集合等于 expected_metrics.queries.series_only"] },
  { id: "F1.2", name: "关键词叠加系列筛选并清空/重置", assertions: ["JCR+JCP+输送 = 5 款", "清空 = 8 款", "重置 = 18 款且 chips 取消"] },
  { id: "F2.1", name: "选型建议随工况变化并覆盖空态", assertions: ["默认 [JCR-090,JCB-180]", "outdoor/hightemp/washdown/corrosive 集合", "负载 1200 → [JCB-180]", "300 重载 → 3 款"] },
  { id: "F2.2", name: "恢复默认工况与场景初始值", assertions: ["默认值回退", "warehouse-conveyor 场景预填与回退"] },
  { id: "F3.1", name: "对照上限 3 款，第 4 款被拒，移除后可再添加", assertions: ["badge 3/3", "第 4 款 aria-pressed=false", "对照页列正确", "移除后可加第 4 款"] },
  { id: "F3.2", name: "第 4 款被拒时 role=alert 提示可见且文案精确", assertions: ["role=alert", "文案精确", "对照页不含 JCR-110"] },
  { id: "F4.1", name: "询价清单跨页、跨刷新保留（含数量）", assertions: ["徽标 2 跨 3 页", "刷新后数量 2 保留"] },
  { id: "F4.2", name: "询价清单增删/清空/数量夹紧 1–99", assertions: ["加 3 删 1", "120→99", "0→1", "清空后刷新仍空"] },
  { id: "Q1.1", name: "默认 18 款机型（列表 + 首页 + oracle）", assertions: ["共 18 款机型", "18 张卡片", "首页 18 款机型", "oracle 18"] },
  { id: "Q1.2", name: "默认 5 个系列及 4/4/3/3/4 分布", assertions: ["5 个系列", "5 个 chip", "各系列 4/4/3/3/4 款"] },
  { id: "Q2.1", name: "组合工况精确集合 JCR-090,JCR-110,JCP-090", assertions: ["共 3 款机型", "型号集合精确", "与 expected_metrics 一致"] },
  { id: "Q2.2", name: "单项关键词 6 款、扭矩 ≥3000 为 8 款、重置恢复 18 款", assertions: ["keyword_only 6 款", "torque_only 8 款", "reset 18 款"] },
  { id: "Q3.1", name: "对照表 7 个数值/单位行逐格等于 oracle 口径", assertions: ["JCR-070/JCP-090/JCB-220 三列", "7 行 × 3 格 = 21 格文本相等"] },
  { id: "Q3.2", name: "对照表 7 个公差/精度/环境行逐格等于 oracle 口径", assertions: ["7 行 × 3 格 = 21 格文本相等"] },
  { id: "Q4.1", name: "留言 9 拒 / 10 过 / 500 过 / 501 拒，计数器同步", assertions: ["err-message 文案", "计数器 9/10/500/501", "成功面板", "摘要含留言与机型", "mailto 链接"] },
  { id: "Q4.2", name: "空值/必填缺一/格式非法/空清单均被拦截", assertions: ["四项错误全显", "焦点 inq-company", "缺留言焦点 inq-message", "非法联系方式", "空清单 err-items 焦点"] },
  { id: "AC2", name: "离线运行：所有路由无控制台错误、无外部请求", assertions: ["9 路由资源计时 0 跨源", "0 console error"] },
] as const;
