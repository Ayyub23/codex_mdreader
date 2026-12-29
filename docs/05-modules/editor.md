---
id: "MOD-003"
title: "模式与原文"
type: "module"
status: "active"
version: "0.2.0"
created: "2026-12-21"
updated: "2026-12-28"
related_requirements: ["REQ-003"]
related_modules: []
source_paths: ["src/editor/create.ts"]
test_paths: ["tests/e2e/run.mjs"]
tags: ["module"]
---
# 模式与原文

## 1. 职责

协调 CodeMirror 的文档、语言、选区、视口和撤销栈。

## 2. 源码

[src/editor/create.ts](../../src/editor/create.ts)

## 3. 输入与输出

字符串和文件类型进入 EditorView，更新回调传出 sliceDoc。

## 4. 原理

Compartment 只替换语言与即时插件。

## 5. 调用关系

窗口切换活动文档时先保存 EditorState 和视口，按 ID 恢复对应历史。更改模式使用 Compartment 重配置。详见 [工作区](workspace.md)。

## 6. 默认配置

Markdown 默认即时，HTML 默认分栏。保留第一种换行风格，快照恢复视口。

## 7. 异常

新文件销毁旧视图以隔离撤销栈。切换模式保持同一视图。

## 8. 安全边界

非活动标签在内存缓存状态，磁盘由主进程管理。

## 9. 使用示例

编辑后跨模式按 Ctrl+Z，核对原文和修改标志。

## 10. 验证

TEST-003。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

不支持非 UTF-8 自动转码，混合换行需谨慎。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-002 · LOG-20261221-003，首版实现。

2026-12-28 · ADR-010 · 支持切换标签及跨窗口保留历史。
