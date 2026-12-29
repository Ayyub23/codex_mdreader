---
id: "RPT-001"
title: "v0.1.0 独立复现报告"
type: "report"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-008"]
related_modules: []
source_paths: ["scripts/reproduce.mjs","vitest.config.mjs"]
test_paths: []
tags: ["report"]
---
# v0.1.0 独立复现报告

**通过功能复现。两份 ZIP 的 SHA-256 不同。** 2026-12-21 在同一台 Windows 10 x64 机器上从 1b86ebb 克隆，工作目录与依赖安装独立，复用本机 pnpm 下载缓存。之后仅补充文档、证据及 Vitest 发现范围配置。无第二台机器的验证结果。

|步骤|结果|
|---|---|
|git clone --no-hardlinks 和检出指定提交|通过|
|pnpm.cmd install --frozen-lockfile --prefer-offline|通过，15.847 秒|
|pnpm.cmd run verify|通过，45.109 秒。6 个 Vitest，11 个开发版窗口场景|
|pnpm.cmd exec electron-builder --win --x64|通过，生成免安装 ZIP|
|tar.exe 解压与启动打包程序|解压通过，10 个打包版窗口场景全部通过|
|原交付包中文目录解压|另行执行，同样通过 10 项打包版测试|

## 对照

交付包为 147661198 字节，SHA-256 为 `aaaac54273dacaf74535c239ae1a9e844826556c1330abba12ab881c79b2d775`。

独立包为 147661189 字节，SHA-256 为 `a4a8cc66f5c3e02df88ac0468b6d5e03f05d82af0ecdec9ae1f37dd4678c2d7d`。

核对两个 app.asar 的 66 个目录与文件条目，唯一内容差异是 dist/index.html 行尾。另核对 4 个示例，均有相同行尾差异。Git 采用 LF，原工作区部分文件末尾含 CRLF。换行统一后上述文本相同。此比较不涵盖所有 ZIP 元数据。详细命令、耗时、退出码与截取输出见 [独立记录](../machine/reproduce-v0.1.0.json)。

## 首次失败与调整

首次克隆到系统临时盘，pnpm 重新下载 472 项依赖。Mermaid 和 Biome 下载报错 23，重试后无进展，约 212 秒时停止。改在项目 reports 下生成独立目录，优先使用同盘缓存。验证后发现 Vitest 会搜索嵌套仓库，增加 vitest.config.mjs 限定根目录 tests，复查仅发现两份测试文件。
