---
id: "DOC-DATA"
title: "机器索引与维护流程"
type: "guide"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["guide"]
---
# 机器索引与维护流程

## 数据来源

|入口|含义与更新方式|
|---|---|
|project.json|从 package.json 读取名称、版本和脚本|
|documents.json|读取根目录及 docs 的正式 Markdown、YAML 元数据、相对路径和正文 SHA-256，排除自动索引本身|
|requirements.json、tasks.json|从 REQUIREMENTS.md 顶部 records 投影生成|
|modules.json|文档中 type 为 module 的条目|
|traceability.json|合并需求、任务、模块路径、决策号、日志、发布、测试及验收条件|
|dependencies.json|将本地已安装直接版本与 pnpm-lock.yaml 的根 importer 核对|
|environment.json、test-results.json|从 doctor、Vitest、Playwright 运行输出采集并保留提交号|
|reproduce.json|独立验证成功后的报告快照，记录 revision、步骤输出末尾、耗时、退出状态和 SHA-256|

## 查询示例

~~~powershell
$matrix = Get-Content docs/machine/traceability.json -Raw -Encoding UTF8 | ConvertFrom-Json
$matrix | Where-Object id -eq REQ-HTML-002 | Format-List
$docs = Get-Content docs/machine/documents.json -Raw -Encoding UTF8 | ConvertFrom-Json
$docs | Where-Object type -eq decision | Select-Object id,title,path
~~~

## 更新与验证

- 元数据使用 UTF-8 和 ISO 日期，脚本计算摘要前将 CRLF 正规化成 LF。正文变化也会使 docs:check 报告索引过期。
- 编辑 Markdown 后执行 pnpm run docs:generate，再执行 pnpm run docs:check。检查覆盖必填字段、ID 唯一性、模块关联、常规相对链接、路径、命令、已完成任务测试和索引一致性。Markdown 的显示表格与语义仍需人工核对。
- 运行 pnpm run verify 后检查 reports/unit.json 和 reports/e2e.json。确认在目标提交上测试成功后，运行 pnpm run evidence 写入快照。正式构建的独立报告单独由发布维护者复核后保存。用例快照记录被测版本，后续文档提交不等同于重新执行。
- reports、release、dist 与依赖目录被 Git 忽略。避免在机器索引中记录用户内容，复制日志前核对路径和输出。
