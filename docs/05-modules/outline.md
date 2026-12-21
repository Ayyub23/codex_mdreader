---
id: "MOD-011"
title: "文档大纲"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-011"]
related_modules: []
source_paths: ["src/renderer/app.tsx"]
test_paths: ["tests/e2e/run.mjs","tests/unit/parser.test.ts"]
tags: ["module"]
---
# 文档大纲

## 1. 职责

建立可点击的章节列表并将跳转同步到编辑器。

## 2. 源码

[src/renderer/app.tsx](../../src/renderer/app.tsx)

## 3. 输入与输出

Markdown 读取 heading_open 的行号，HTML 读取 h1 到 h6，点击后派发选区。

## 4. 原理

默认展开，缩进按标题级别计算。

## 5. 调用关系

Markdown 调用 headings，HTML 由 DOMParser 提取 h1 至 h6，按源码标签出现位置估计行号。jump 取目标行首，派发 selection 和 scrollIntoView，再将焦点还给编辑器。关联 REQ-011，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

默认展开，缩进按标题级别计算。

## 7. 异常

空大纲显示提示，行号限制到当前文档。

## 8. 安全边界

标题使用 React 文本节点显示。

## 9. 使用示例

点击欢迎文档中的流程图标题，应定位到对应行。

## 10. 验证

TEST-010、TEST-101、TEST-104。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

HTML 位置由标签近似查找，注释和同一行多个标题可能影响定位。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-005 · LOG-20261221-006，首版实现。
