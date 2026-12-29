---
id: "MOD-010"
title: "主题与缩放"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-29"
related_requirements: ["REQ-010","REQ-022","REQ-023","REQ-024"]
related_modules: []
source_paths: ["src/styles/app.css","src/styles/article.css","src/renderer/app.tsx","src/renderer/themes.tsx","src/shared/themes.ts","src/shared/types.ts","src/preload/bridge.ts","src/main/index.ts"]
test_paths: ["tests/e2e/run.mjs","tests/e2e/colors.mjs","tests/e2e/updates.mjs","tests/unit/themes.test.ts"]
tags: ["module"]
---
# 主题与缩放

## 1. 职责

全界面配色与单标签文档缩放。

## 2. 源码

[src/styles/app.css](../../src/styles/app.css)

## 3. 输入与输出

主题写入 prefs.json，媒体查询决定系统模式，CSS 变量控制面板和正文。

## 4. 原理

配色由基础色生成，手动覆盖优先。预览限本窗口，保存后全局同步。

## 5. 调用关系

init 返回 theme，App 合并 prefers-color-scheme 与手动偏好，在 shell 上添加 dark。分栏正文接收配色变量，独立 HTML 保留原色。主题通过 IPC 保存，缩放仅作用于 work。关联 REQ-010，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

跟随系统，另有浅色、深色、纸黄色、绿豆沙色和自定义主题。缩放 50% 至 300%，默认 100%。

## 7. 异常

未配置时采用系统颜色。

## 8. 安全边界

独立网页样式留在子页面。

## 9. 使用示例

选择纸黄色，再展开自定义配色调整目录背景，保存后在其他窗口检查。

## 10. 验证

TEST-010、TEST-401 至 TEST-407。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

缩放不跨会话保存。独立网页沿用自己的配色。

## 12. 修改历史

2026-12-29 · ADR-013 · LOG-20261229-002，新增分区主题、主题交换和标签临时缩放。

2026-12-21 · v0.1.0 · ADR-005 · LOG-20261221-006，首版实现。
