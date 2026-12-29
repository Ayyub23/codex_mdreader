---
id: "MOD-009"
title: "快捷键与搜索"
type: "module"
status: "active"
version: "0.2.0"
created: "2026-12-21"
updated: "2026-12-28"
related_requirements: ["REQ-009"]
related_modules: []
source_paths: ["src/renderer/app.tsx"]
test_paths: ["tests/e2e/run.mjs"]
tags: ["module"]
---
# 快捷键与搜索

## 1. 职责

在编辑区与预览区提供统一命令入口，避免浏览器快捷键抢占。

## 2. 源码

[src/renderer/app.tsx](../../src/renderer/app.tsx)

## 3. 输入与输出

捕获键盘事件，映射到 change、file、find 和全文操作。

## 4. 原理

Ctrl+/ 记忆上一次非源码视图。查找切换源码以显示全部匹配项。

## 5. 调用关系

press 处理 F11、Esc 和带 Ctrl 的组合，处理前阻止默认行为。frame 加载后将按键转发到当前 keyHandler。格式快捷键在选区前后插入成对标记；查找使用 CodeMirror 的 openSearchPanel。关联 REQ-009，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

Ctrl+/ 记忆上一次非源码视图。查找切换源码以显示全部匹配项。

## 7. 异常

Esc 退出专注，HTML 不启用即时 Markdown。

## 8. 安全边界

只调用受限 Bridge，路径来自系统对话框或拖入文件。

## 9. 使用示例

Ctrl+F 输入标题，再使用替换框。

|操作|按键|
|---|---|
|新标签、关闭当前标签|Ctrl+T、Ctrl+W|
|下一标签、上一标签|Ctrl+Tab、Ctrl+Shift+Tab|
|打开新窗口、退出所有窗口|Ctrl+Shift+N、Ctrl+Q|

## 10. 验证

TEST-003、TEST-010。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

使用 Windows Ctrl 键位，暂未提供重映射。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-005 · LOG-20261221-003，首版实现。

2026-12-28 · ADR-010 · 标签及窗口快捷键。
