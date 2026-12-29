---
id: "DOC-REQ"
title: "需求与验收矩阵"
type: "requirements"
status: "active"
version: "0.3.0"
created: "2026-12-21"
updated: "2026-12-29"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["requirements"]
records: [{"id":"REQ-001","title":"Markdown 阅读","task":"TASK-001","module":"MOD-001","tests":["TEST-001","TEST-101","TEST-102","TEST-103"],"log":"LOG-20261221-004","adr":"ADR-003","release":"REL-001","status":"done","acceptance":"打开欢迎.md，分栏下核对表格、公式、脚注、复选框。"},{"id":"REQ-002","title":"即时编辑","task":"TASK-002","module":"MOD-002","tests":["TEST-002","TEST-103"],"log":"LOG-20261221-004","adr":"ADR-003","release":"REL-001","status":"done","acceptance":"点击第二个标题后看到 ##，点击另一段后标题恢复。"},{"id":"REQ-003","title":"模式与原文","task":"TASK-003","module":"MOD-003","tests":["TEST-003"],"log":"LOG-20261221-003","adr":"ADR-002","release":"REL-001","status":"done","acceptance":"编辑后跨模式按 Ctrl+Z，核对原文和修改标志。"},{"id":"REQ-HTML-001","title":"HTML 兼容","task":"TASK-004","module":"MOD-004","tests":["TEST-021","TEST-023"],"log":"LOG-20261221-005","adr":"ADR-004","release":"REL-001","status":"done","acceptance":"打开网页.html，检查绿色背景及叶片图标。"},{"id":"REQ-006","title":"本地文件","task":"TASK-005","module":"MOD-005","tests":["TEST-006","TEST-105","TEST-106"],"log":"LOG-20261221-003","adr":"ADR-006","release":"REL-001","status":"done","acceptance":"将含中文和 BOM 的文件另存，比较字节。"},{"id":"REQ-007","title":"异常恢复","task":"TASK-006","module":"MOD-006","tests":["TEST-007","TEST-012"],"log":"LOG-20261221-007","adr":"ADR-006","release":"REL-001","status":"done","acceptance":"临时配置中编辑，退出进程后重开，选择恢复并核对未保存标记。"},{"id":"REQ-008","title":"独立构建","task":"TASK-007","module":"MOD-007","tests":["TEST-008"],"log":"LOG-20261221-009","adr":"ADR-008","release":"REL-001","status":"done","acceptance":"执行 pnpm run reproduce，检查 success 和解压运行结果。"},{"id":"REQ-HTML-002","title":"实时分栏","task":"TASK-008","module":"MOD-008","tests":["TEST-022","TEST-023"],"log":"LOG-20261221-005","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"输入标题，停顿后确认右侧更新。拖动分隔条测试宽度。"},{"id":"REQ-009","title":"快捷键与搜索","task":"TASK-009","module":"MOD-009","tests":["TEST-003","TEST-010"],"log":"LOG-20261221-003","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"Ctrl+F 输入标题，再使用替换框。"},{"id":"REQ-010","title":"主题与缩放","task":"TASK-010","module":"MOD-010","tests":["TEST-010"],"log":"LOG-20261221-006","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"从主题菜单选择深色并确认界面切换。"},{"id":"REQ-011","title":"文档大纲","task":"TASK-011","module":"MOD-011","tests":["TEST-010","TEST-101","TEST-104"],"log":"LOG-20261221-006","adr":"ADR-005","release":"REL-001","status":"done","acceptance":"点击欢迎文档中的流程图标题，应定位到对应行。"},{"id":"REQ-012","title":"HTML 与 PDF 导出","task":"TASK-012","module":"MOD-012","tests":["TEST-011"],"log":"LOG-20261221-007","adr":"ADR-006","release":"REL-001","status":"done","acceptance":"更多菜单依次导出 HTML、PDF，检查文件存在并打开核对。"},{"id":"REQ-013","title":"多行 LaTeX 与公式导出","task":"TASK-013","module":"MOD-001","tests":["TEST-201","TEST-202","TEST-203","TEST-206"],"log":"LOG-20261228-001","adr":"ADR-009","release":"REL-002","status":"done","acceptance":"打开公式.md，核对跨行分式、矩阵、转义边界及导出。"},{"id":"REQ-014","title":"多标签与资源隔离","task":"TASK-014","module":"MOD-013","tests":["TEST-205","TEST-207"],"log":"LOG-20261228-002","adr":"ADR-010","release":"REL-002","status":"done","acceptance":"打开同名笔记，切换时两张图应来自各自目录。"},{"id":"REQ-015","title":"窗口拆分与重复打开","task":"TASK-015","module":"MOD-013","tests":["TEST-208","TEST-211"],"log":"LOG-20261228-002","adr":"ADR-010","release":"REL-002","status":"done","acceptance":"拆分后撤销，再次打开定位旧窗口。模拟目标失败应保留原文。"},{"id":"REQ-016","title":"退出与会话恢复","task":"TASK-016","module":"MOD-006","tests":["TEST-204","TEST-209","TEST-210","TEST-212"],"log":"LOG-20261228-002","adr":"ADR-011","release":"REL-002","status":"done","acceptance":"全部保存中途失败应中止退出；正常重启后在单窗口恢复位置。"},{"id":"REQ-017","title":"文件目录树","task":"TASK-017","module":"MOD-014","tests":["TEST-301","TEST-302"],"log":"LOG-20261229-001","adr":"ADR-012","release":"REL-003","status":"done","acceptance":"展开、返回上级和搜索未展开目录，打开同一文件定位已有标签。"},{"id":"REQ-018","title":"标签拖放合并","task":"TASK-018","module":"MOD-014","tests":["TEST-303","TEST-304"],"log":"LOG-20261229-001","adr":"ADR-012","release":"REL-003","status":"done","acceptance":"拖出后仅在目标标签栏合并，取消或失败不丢失原文。"},{"id":"REQ-019","title":"按需安装扩展","task":"TASK-019","module":"MOD-014","tests":["TEST-306","TEST-307"],"log":"LOG-20261229-001","adr":"ADR-012","release":"REL-003","status":"review","acceptance":"识别缺失项，离线校验安装，线上渠道发布后复测。"},{"id":"REQ-020","title":"宏配置与冲突","task":"TASK-020","module":"MOD-014","tests":["TEST-308","TEST-309"],"log":"LOG-20261229-001","adr":"ADR-012","release":"REL-003","status":"done","acceptance":"批量导入、冲突选择与导出配置，不改原文。"},{"id":"REQ-021","title":"科研公式与绘图","task":"TASK-021","module":"MOD-014","tests":["TEST-310","TEST-311","TEST-312","TEST-313"],"log":"LOG-20261229-001","adr":"ADR-012","release":"REL-003","status":"done","acceptance":"逐项检查常见语法、受限绘图和导出。"},{"id":"REQ-022","title":"标签文档缩放","task":"TASK-022","module":"MOD-010","tests":["TEST-401","TEST-404","TEST-405"],"log":"LOG-20261229-002","adr":"ADR-013","release":"REL-004","status":"done","acceptance":"检查三种入口、上下限、拖动合并与重开恢复。"},{"id":"REQ-023","title":"护眼主题和自由配色","task":"TASK-023","module":"MOD-010","tests":["TEST-402","TEST-404","TEST-406"],"log":"LOG-20261229-002","adr":"ADR-013","release":"REL-004","status":"done","acceptance":"切换纸黄及绿豆沙主题，预览和还原分区颜色。"},{"id":"REQ-024","title":"多主题管理和 JSON 交换","task":"TASK-024","module":"MOD-010","tests":["TEST-403","TEST-405","TEST-407"],"log":"LOG-20261229-002","adr":"ADR-013","release":"REL-004","status":"done","acceptance":"导出后导入同名副本，验证无效文件及重启恢复。"}]
---
# 需求与验收矩阵

面向 Windows x64。done 表示关联自动化用例通过，人工验证范围见测试计划。review 表示仍需验证真实发布渠道。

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
|REQ-010|主题与缩放|TASK-010|MOD-010|TEST-010|从主题菜单选择深色并确认界面切换。|
|REQ-011|文档大纲|TASK-011|MOD-011|TEST-010 TEST-101 TEST-104|点击欢迎文档中的流程图标题，应定位到对应行。|
|REQ-012|HTML 与 PDF 导出|TASK-012|MOD-012|TEST-011|更多菜单依次导出 HTML、PDF，检查文件存在并打开核对。|
|REQ-013|多行 LaTeX 与公式导出|TASK-013|MOD-001|TEST-201 TEST-202 TEST-203 TEST-206|打开公式.md，核对跨行分式、矩阵、转义边界及导出。|
|REQ-014|多标签与资源隔离|TASK-014|MOD-013|TEST-205 TEST-207|打开同名笔记，切换时两张图应来自各自目录。|
|REQ-015|窗口拆分与重复打开|TASK-015|MOD-013|TEST-208 TEST-211|拆分后撤销，再次打开定位旧窗口。模拟目标失败应保留原文。|
|REQ-016|退出与会话恢复|TASK-016|MOD-006|TEST-204 TEST-209 TEST-210 TEST-212|全部保存中途失败应中止退出；正常重启后在单窗口恢复位置。|
|REQ-017|文件目录树|TASK-017|MOD-014|TEST-301 TEST-302|展开、返回上级和搜索未展开目录，打开同一文件定位已有标签。|
|REQ-018|标签拖放合并|TASK-018|MOD-014|TEST-303 TEST-304|拖出后仅在目标标签栏合并，取消或失败不丢失原文。|
|REQ-019|按需安装扩展|TASK-019|MOD-014|TEST-306 TEST-307|识别缺失项，离线校验安装，线上渠道发布后复测。|
|REQ-020|宏配置与冲突|TASK-020|MOD-014|TEST-308 TEST-309|批量导入、冲突选择与导出配置，不改原文。|
|REQ-021|科研公式与绘图|TASK-021|MOD-014|TEST-310 TEST-311 TEST-312 TEST-313|逐项检查常见语法、受限绘图和导出。|
|REQ-022|标签文档缩放|TASK-022|MOD-010|TEST-401 TEST-404 TEST-405|检查三种入口、上下限、拖动合并与重开恢复。|
|REQ-023|护眼主题和自由配色|TASK-023|MOD-010|TEST-402 TEST-404 TEST-406|切换纸黄及绿豆沙主题，预览和还原分区颜色。|
|REQ-024|多主题管理和 JSON 交换|TASK-024|MOD-010|TEST-403 TEST-405 TEST-407|导出后导入同名副本，验证无效文件及重启恢复。|
