---
id: "DOC-REQ"
title: "需求与验收矩阵"
type: "requirements"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["requirements"]
records: [{"id":"REQ-001","title":"Markdown 阅读","task":"TASK-001","module":"MOD-001","tests":["TEST-001","TEST-101","TEST-102","TEST-103"],"log":"LOG-20261221-004","adr":"ADR-003","release":"REL-001","status":"done","acceptance":"打开欢迎.md，分栏下核对表格、公式、脚注、复选框。"},{"id":"REQ-002","title":"即时编辑","task":"TASK-002","module":"MOD-002","tests":["TEST-002","TEST-103"],"log":"LOG-20261221-004","adr":"ADR-003","release":"REL-001","status":"done","acceptance":"点击第二个标题后看到 ##，点击另一段后标题恢复。"},{"id":"REQ-003","title":"模式与原文","task":"TASK-003","module":"MOD-003","tests":["TEST-003"],"log":"LOG-20261221-003","adr":"ADR-002","release":"REL-001","status":"done","acceptance":"编辑后跨模式按 Ctrl+Z，核对原文和修改标志。"},{"id":"REQ-HTML-001","title":"HTML 兼容","task":"TASK-004","module":"MOD-004","tests":["TEST-021","TEST-023"],"log":"LOG-20261221-005","adr":"ADR-004","release":"REL-001","status":"done","acceptance":"打开网页.html，检查绿色背景及叶片图标。"},{"id":"REQ-006","title":"本地文件","task":"TASK-005","module":"MOD-005","tests":["TEST-006","TEST-105","TEST-106"],"log":"LOG-20261221-003","adr":"ADR-006","release":"REL-001","status":"done","acceptance":"将含中文和 BOM 的文件另存，比较字节。"},{"id":"REQ-007","title":"异常恢复","task":"TASK-006","module":"MOD-006","tests":["TEST-007","TEST-012"],"log":"LOG-20261221-007","adr":"ADR-006","release":"REL-001","status":"done","acceptance":"临时配置中编辑，退出进程后重开，选择恢复并核对未保存标记。"},{"id":"REQ-008","title":"独立构建","task":"TASK-007","module":"MOD-007","tests":["TEST-008"],"log":"LOG-20261221-009","adr":"ADR-008","release":"REL-001","status":"review","acceptance":"执行 pnpm run reproduce，检查 success 和解压运行结果。"},{"id":"REQ-HTML-002","title":"实时分栏","task":"TASK-008","module":"MOD-008","tests":["TEST-022","TEST-023"],"log":"LOG-20261221-005","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"输入标题，停顿后确认右侧更新。拖动分隔条测试宽度。"},{"id":"REQ-009","title":"快捷键与搜索","task":"TASK-009","module":"MOD-009","tests":["TEST-003","TEST-010"],"log":"LOG-20261221-003","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"Ctrl+F 输入标题，再使用替换框。"},{"id":"REQ-010","title":"主题与缩放","task":"TASK-010","module":"MOD-010","tests":["TEST-010"],"log":"LOG-20261221-006","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"连续点两次主题按钮并确认深色界面。"},{"id":"REQ-011","title":"文档大纲","task":"TASK-011","module":"MOD-011","tests":["TEST-010","TEST-101","TEST-104"],"log":"LOG-20261221-006","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"点击欢迎文档中的流程图标题，应定位到对应行。"},{"id":"REQ-012","title":"HTML 与 PDF 导出","task":"TASK-012","module":"MOD-012","tests":["TEST-011"],"log":"LOG-20261221-007","adr":"ADR-006","release":"REL-001","status":"done","acceptance":"更多菜单依次导出 HTML、PDF，检查文件存在并打开核对。"}]
---
# 需求与验收矩阵

面向 Windows x64。done 表示关联自动化用例通过，人工验证范围见测试计划。review 表示仍需复核独立构建。

|需求|功能|任务|模块|验证|验收操作|
|---|---|---|---|---|---|
|REQ-001|Markdown 阅读|TASK-001|MOD-001|TEST-001 TEST-101 TEST-102 TEST-103|打开欢迎.md，分栏下核对表格、公式、脚注、复选框。|
|REQ-002|即时编辑|TASK-002|MOD-002|TEST-002 TEST-103|点击第二个标题后看到 ##，点击另一段后标题恢复。|
|REQ-003|模式与原文|TASK-003|MOD-003|TEST-003|编辑后跨模式按 Ctrl+Z，核对原文和修改标志。|
|REQ-HTML-001|HTML 兼容|TASK-004|MOD-004|TEST-021 TEST-023|打开网页.html，检查绿色背景及叶片图标。|
|REQ-006|本地文件|TASK-005|MOD-005|TEST-006 TEST-105 TEST-106|将含中文和 BOM 的文件另存，比较字节。|
|REQ-007|异常恢复|TASK-006|MOD-006|TEST-007 TEST-012|临时配置中编辑，退出进程后重开，选择恢复并核对未保存标记。|
|REQ-008|独立构建|TASK-007|MOD-007|TEST-008|执行 pnpm run reproduce，检查 success 和解压运行结果。|
|REQ-HTML-002|实时分栏|TASK-008|MOD-008|TEST-022 TEST-023|输入标题，停顿后确认右侧更新。拖动分隔条测试宽度。|
|REQ-009|快捷键与搜索|TASK-009|MOD-009|TEST-003 TEST-010|Ctrl+F 输入标题，再使用替换框。|
|REQ-010|主题与缩放|TASK-010|MOD-010|TEST-010|连续点两次主题按钮并确认深色界面。|
|REQ-011|文档大纲|TASK-011|MOD-011|TEST-010 TEST-101 TEST-104|点击欢迎文档中的流程图标题，应定位到对应行。|
|REQ-012|HTML 与 PDF 导出|TASK-012|MOD-012|TEST-011|更多菜单依次导出 HTML、PDF，检查文件存在并打开核对。|
