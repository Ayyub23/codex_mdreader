---
id: "DOC-TEST"
title: "测试计划与证据解释"
type: "testing"
status: "active"
version: "0.3.0"
created: "2026-12-21"
updated: "2026-12-29"
related_requirements: []
related_modules: []
source_paths: []
test_paths: ["tests/unit/formula.test.ts","tests/integration/workspace.test.ts","tests/e2e/tabs.mjs","tests/e2e/run.mjs","tests/unit/parser.test.ts","tests/integration/files.test.ts"]
tags: ["testing"]
---
# 测试计划与证据解释

## v0.3.0 新增检查

- TEST-301、302 验证目录展开、搜索、上级、去重和路径限制。
- TEST-303、304 使用 Electron 指针事件验证拆分、正文取消、Esc、合并和撤销。TEST-305 多屏混合缩放、物理鼠标和长时间压力测试仍待人工执行。
- TEST-306、307 覆盖四个本地包与下载模拟，真实 Releases 未验证。TEST-308、309 核对解析错误、同名选择与完整 JSON。
- TEST-310 至 313 检查代表命令、直链、坐标图、切换启用和 HTML/PDF 生成。PDF 页数、字体和分页未逐页比对。TEST-314 记录安装、卸载及独立复现，证据见[发布记录](../releases/v0.3.0.md)。

## 自动化

运行 pnpm run verify。Vitest 隔离临时文件；Playwright 启动真实 Electron 窗口，替换系统对话框返回值，在临时目录写出文件。测试不使用个人文档。报告见 [机器证据](../machine/test-results.json)。

|用例|断言|
|---|---|
|TEST-001、002|欢迎表格可见，点击标题恢复 Markdown|
|TEST-003|跨模式编辑、撤销、切换后恢复未修改状态|
|TEST-006|临时中文路径的保存结果逐字符匹配|
|TEST-007、012|草稿落盘，强制退出后新进程恢复页面和修改标记|
|TEST-010|搜索面板可见，深色类与大纲点击生效|
|TEST-011|HTML、PDF 文件均产生且长度大于 500 字节|
|TEST-021、022|分栏展示 KaTeX、Mermaid SVG，输入的标题出现在预览|
|TEST-023|示例图片有效，CSS 背景颜色符合预期；后续脚本和事件属性被滤除|
|TEST-101、102、103|代码围栏不混入大纲，渲染基本插件、块行号与原 HTML 正确|
|TEST-104|解析 1000 个标题并断言数量，一次实测 23 ms，仅为本机解析样本|
|TEST-105、106|带 BOM 和 CRLF 的中文文件无损写回，路径越界及非法类型拒绝|
|TEST-008|独立克隆复现并运行解压包，结果单独记录在发布报告|

## 0.2.0 新增覆盖

|用例|断言|
|---|---|
|TEST-201 至 TEST-203|跨行分式、行内与环境语法、转义与代码边界|
|TEST-204、TEST-205|草稿格式兼容、路径身份和会话书签|
|TEST-206|预览与 HTML 导出包含排版后的分数|
|TEST-207、TEST-208|同名文件图片隔离、窗口交接、撤销和重复打开|
|TEST-209、TEST-210|退出选择、重启与异常草稿|
|TEST-211、TEST-212|注入窗口加载和文件写入失败，检查文档仍可编辑|

开发版 11 项 Vitest 和 18 项 Electron。解压版运行 17 项 Electron，跳过开发专用 TEST-012。系统打开由事件模拟，PDF 文件头检查不验证分页。

## 人工验收

- 用拼音输入法在标题和列表连续组词、撤销、移动光标，核对候选字符不丢失。拖入文件打开新标签，旧文档应保留。
- 预览中拖动分隔条、双向滚动，核对大纲与原文位置。修改磁盘副本再保存，检查覆盖确认和取消路径。
- 检查缩放、全屏退出、复制、深色样式、远程图片断网、PDF 分页、混合换行和超大文件。自动用例不证明上述所有人工场景通过。
- 失败时查看 reports/error.png 和命令日志，记录版本、复现输入、预期与实际、修复提交和回归结果，避免暴露真实用户路径。
