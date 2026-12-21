---
id: "MOD-003"
title: "模式与原文"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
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

App.accept 在打开时调用 create，updateListener 只在 docChanged 时回传 sliceDoc。模式变化调用 configure，使用 mode.reconfigure 和 scrollSnapshot 同一事务派发。新文件重新创建视图，另存同类型不清除历史。关联 REQ-003，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

Markdown 默认即时，HTML 默认分栏。保留第一种换行风格，快照恢复视口。

## 7. 异常

新文件销毁旧视图以隔离撤销栈。切换模式保持同一视图。

## 8. 安全边界

应用内存只存当前文档，磁盘由主进程管理。

## 9. 使用示例

编辑后跨模式按 Ctrl+Z，核对原文和修改标志。

## 10. 验证

TEST-003。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

不支持多标签或非 UTF-8 自动转码，混合换行需谨慎。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-002 · LOG-20261221-003，首版实现。
