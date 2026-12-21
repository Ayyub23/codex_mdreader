---
id: "MOD-010"
title: "主题与缩放"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-010"]
related_modules: []
source_paths: ["src/styles/app.css"]
test_paths: ["tests/e2e/run.mjs"]
tags: ["module"]
---
# 主题与缩放

## 1. 职责

统一工具栏、侧栏和编辑区的颜色与缩放。

## 2. 源码

[src/styles/app.css](../../src/styles/app.css)

## 3. 输入与输出

主题写入 prefs.json，媒体查询决定系统模式，CSS 变量控制面板和正文。

## 4. 原理

系统、浅色、深色循环。缩放 70% 到 160%，默认 100%。

## 5. 调用关系

init 返回 theme，App 合并 prefers-color-scheme 与手动偏好，在 shell 上添加 dark。article.css 的 night 用于分栏正文，独立 HTML 保留原色。主题通过 IPC 保存，缩放仅作用于 work。关联 REQ-010，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

系统、浅色、深色循环。缩放 70% 到 160%，默认 100%。

## 7. 异常

未配置时采用系统颜色。

## 8. 安全边界

独立网页样式留在子页面。

## 9. 使用示例

连续点两次主题按钮并确认深色界面。

## 10. 验证

TEST-010。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

缩放不跨会话保存。独立网页沿用自己的配色。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-005 · LOG-20261221-006，首版实现。
