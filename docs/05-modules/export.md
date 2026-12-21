---
id: "MOD-012"
title: "HTML 与 PDF 导出"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-012"]
related_modules: []
source_paths: ["src/main/index.ts"]
test_paths: ["tests/e2e/run.mjs"]
tags: ["module"]
---
# HTML 与 PDF 导出

## 1. 职责

把当前内容生成静态网页或可打印文件，不改变源文档保存状态。

## 2. 源码

[src/main/index.ts](../../src/main/index.ts)

## 3. 输入与输出

从 page 得到静态网页，系统对话框选路径。

## 4. 原理

HTML 改写本地资源引用，PDF 经隐藏窗口 printToPDF。

## 5. 调用关系

output 使用 page(text, web, false)，再调用 Bridge.export。HTML 移除内部 base 标签并换算输出目录相对路径。PDF 加载临时网页，用 printToPDF 获得 Buffer 后写盘。关联 REQ-012，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

默认浅色和 A4，打印背景。

## 7. 异常

取消返回 false，打印后销毁窗口并清理临时文件。

## 8. 安全边界

打印窗口禁用 JavaScript；导出清理后的内容。

## 9. 使用示例

更多菜单依次导出 HTML、PDF，检查文件存在并打开核对。

## 10. 验证

TEST-011。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

HTML 引用原资源，移动时需保留相对路径。PDF 分页需人工复核。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-006 · LOG-20261221-007，首版实现。
