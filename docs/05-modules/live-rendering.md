---
id: "MOD-002"
title: "即时编辑"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-002"]
related_modules: ["MOD-001","MOD-003"]
source_paths: ["src/editor/live.ts"]
test_paths: ["tests/e2e/run.mjs","tests/unit/parser.test.ts"]
tags: ["module"]
---
# 即时编辑

## 1. 职责

让选区以外的 Markdown 块显示排版结果，保留原文和光标操作。

## 2. 源码

[src/editor/live.ts](../../src/editor/live.ts)

## 3. 输入与输出

从 EditorState 计算顶层块范围和选区，返回 DecorationSet，渲染后不反写文档。

## 4. 原理

每次文档变化重新解析，仅移动选区时复用块。与选区相交的块显示源码。

## 5. 调用关系

create 注册 live，StateField 根据文档变化或选区变化调用 decorate。markdown-it 行区间转成 CodeMirror 的 from、to 后，Decoration.replace 创建 Rendered。eq 用 HTML 和位置判断复用，图表加载后 requestMeasure 触发布局测量。关联 REQ-002，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

每次文档变化重新解析，仅移动选区时复用块。与选区相交的块显示源码。

## 7. 异常

跳过重叠和空范围，图表失败保留代码。

## 8. 安全边界

清理脚本、事件和样式表。容器限制绘制范围。

## 9. 使用示例

点击第二个标题后看到 ##，点击另一段后标题恢复。

## 10. 验证

TEST-002、TEST-103。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

点击定位到块首，嵌套列表整块展开。超长文档优先使用源码模式。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-003 · LOG-20261221-004，首版实现。
