---
id: "DOC-CHANGE"
title: "版本变更"
type: "changelog"
status: "active"
version: "0.2.0"
created: "2026-12-21"
updated: "2026-12-28"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["changelog"]
---
# 版本变更

## 0.2.0 · 2026-12-28

- 支持多行分式、反斜杠定界符、常用数学环境和 math 围栏。保留源码与静态导出。
- 新增标签切换、跨窗口移动、全局文件去重、独立编辑历史和相对资源定位。
- 增加批量退出确认、多文档草稿与单窗口恢复。修复新标签创建后的输入焦点时序。
- [交付与复现](docs/releases/v0.2.0.md)

## 0.1.0 · 2026-12-21

- 新增即时、源码、分栏视图，支持 Markdown 表格、任务、脚注、公式、代码和流程图。
- 新增静态网页编辑、本地资源协议、文档大纲和主题设置。
- 新增草稿恢复、保存冲突提示、导出、Windows x64 ZIP 与独立构建脚本。
- 修复即时模式下粗体被错误换行，记录见 BUG-001。
- 首版无数据迁移。仅支持 UTF-8，脚本默认禁用。
