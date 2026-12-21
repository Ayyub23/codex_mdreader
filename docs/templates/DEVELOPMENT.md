---
id: "TPL-DEV"
title: "开发记录模板"
type: "template"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["template"]
---
# 开发记录模板

复制下列示例到 docs/devlog/YYYY-MM，替换所有示例值。日期按本地实际开发日期，结论与输出按实际填写，禁止将示例数字当作测试结果。

~~~yaml
---
id: LOG-YYYYMMDD-NNN
title: 本次改动标题
type: log
status: active
version: 0.1.0
created: YYYY-MM-DD
updated: YYYY-MM-DD
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: [log]
---
~~~

## 推荐正文

1. 基本信息。版本、基准提交、任务号、需求号和实际时间。
2. 目标。可观测的完成条件与不涉及范围。
3. 修改前。工作区状态、触发条件和基线行为。
4. 实施。按真实顺序写步骤，包含失败的尝试。
5. 命令。说明运行目录、参数、退出码和关键输出。去除身份与密钥。
6. 文件。列相对路径、职责和对应提交。
7. 机制。解释数据流、接口变化与选择依据。
8. 问题。输入、错误信息和影响范围。
9. 解决。根因分析、决策号与变通方案的限制。
10. 验证。用例编号、预期、实际、耗时或未执行原因。
11. 遗留。风险、已知限制和影响版本。
12. 回退。可恢复版本、数据兼容与复核步骤。
13. 接续。下一步操作和验收信号。
