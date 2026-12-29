---
id: "DOC-STATUS"
title: "项目当前状态"
type: "status"
status: "active"
version: "0.4.0"
created: "2026-12-21"
updated: "2026-12-29"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["status"]
---
# 项目当前状态

2026-12-29 · v0.4.0 新增文档缩放、护眼主题和主题管理。见[本地发行说明](docs/releases/reading-settings.md)。发行提交 8ed80ca，19 项单元及集成与 29 项窗口测试通过。安装版和免安装版位于 release/v0.4.0，两次构建的 ZIP 各通过 27 项窗口测试。见[开发日志](docs/devlog/2026-12/2026-12-29-002-reading.md)。

## v0.3.0 历史记录

2026-12-29 · v0.3.0 本地候选版。已加入文件树、跨窗合并和 11 组常用科研语法，范围与验证见[版本说明](docs/releases/v0.3.0.md)。未上传 GitHub，当前请用离线扩展。下一步核对发布源及混合缩放多屏。

## v0.2.0 历史记录

2026-12-28 · v0.2.0 · Windows x64 免安装包已生成并通过独立克隆复现。

## 实现和验证

保留三种编辑模式、静态网页、导出和恢复。新增多行数学公式、标签、窗口拆分与重复打开定位，退出时检查所有修改。实现见 8e06843、3e353b1，验证基线 5c5b3ba。ADR-009 至 ADR-011 记录选择。11 项单元及集成、18 项开发版窗口、两份 ZIP 各 17 项窗口测试通过。两份 ZIP 哈希不同。

## 环境和启动

Windows 10 x64 19045，Node 24.24.0，pnpm 11.25.0，Electron 42.11.18。解压后运行 MDReader.exe。开发环境执行 pnpm install --frozen-lockfile 再执行 pnpm run dev。

## 待办

本轮实现结束。未做实际输入法组合、Explorer 关联和复杂 PDF 分页的人工验收。后续优先复查这些场景和多标签内存。参见 [问题](docs/10-troubleshooting/KNOWN_ISSUES.md)、[复现](docs/releases/REPRODUCTION-v0.2.0.md)、[索引](docs/INDEX.md)。
