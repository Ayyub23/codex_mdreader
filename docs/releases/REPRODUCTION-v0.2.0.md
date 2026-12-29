---
id: "RPT-002"
title: "v0.2.0 独立复现与校验"
type: "report"
status: "active"
version: "0.2.0"
created: "2026-12-28"
updated: "2026-12-28"
related_requirements: ["REQ-008"]
related_modules: ["MOD-007"]
source_paths: []
test_paths: []
tags: ["report"]
---
# v0.2.0 独立复现与校验

2026-12-28 在 Windows 10 x64 19045 同一台电脑执行。应用实现 3e353b1，测试快照与复现提交 5c5b3ba。后续补齐文档和索引。使用独立 Git 克隆、同盘依赖缓存及临时用户配置，尚未在第二台机器复测。

## 执行过程

pnpm run package:win 生成交付包。用 tar.exe 解压到独立目录，再运行 node tests/e2e/run.mjs 并传入解压出的程序路径，17 项通过。pnpm run reproduce 执行克隆、检出、冻结安装（14.027 秒）、综合验证（61.104 秒）、构建 ZIP（90.609 秒）、解压和应用测试（27.410 秒）。所有步骤退出码均为 0。见 [独立记录](../machine/reproduce.json)。

## SHA-256

|包|校验值|
|---|---|
|交付 ZIP|d6104d1db51f6b0fdbf1e1f192e808d7892cc59e3e4e790f870bf10c0957fa8f|
|复现 ZIP|1435b49acf0b7150fbe1932c1c2fcddbcb6ce3cc7eb772b67c89af95c8ef5612|

两次解压运行均通过 17 项，满足本次功能复现目标。压缩包字节不同。对交付包解压后的 81 个文件逐个计算 SHA-256，与复现目录同名文件比对，75 个相同。差异包括 MDReader.exe、resources/app.asar 和 4 个示例文件。按 ASAR 条目完整性散列比对，仅 dist/index.html 内容有差异。此文件及 garden.css、leaf.svg、欢迎.md、网页.html 的 CRLF 统一为 LF 后文本均相同。尚未确认 EXE 差异原因。三个应用目录内的 package.json 均标明 0.2.0。可用 Get-FileHash 检查交付包。回退前先保存文档并备份配置，旧版应在单独目录运行。
