---
id: "MOD-001"
title: "Markdown 阅读"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-001"]
related_modules: []
source_paths: ["src/markdown/parser.ts"]
test_paths: ["tests/e2e/run.mjs","tests/unit/parser.test.ts"]
tags: ["module"]
---
# Markdown 阅读

## 1. 职责

按同一套语法生成即时块、全文预览和大纲，避免章节与渲染结果脱节。

## 2. 源码

[src/markdown/parser.ts](../../src/markdown/parser.ts)

## 3. 输入与输出

将 Markdown 字符串解析为带行号的 token，再输出 HTML。

## 4. 原理

解析结果保留前后引用上下文。

## 5. 调用关系

headings(text) 筛选 heading_open，取 map[0] + 1 得编辑器行号。blocks(text) 在同一次 parse 产生的环境里匹配顶层开始与结束 token，返回 {start,end,html}。page 直接使用 md.render 输出整页。关联 REQ-001，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

md 启用 HTML、自动链接、任务、脚注和 KaTeX。围栏语言存在时 Highlight.js 着色。

## 7. 异常

未知语言回退转义文本，错误公式保留可读提示。

## 8. 安全边界

允许 HTML 解析，插入页面前必须经过 clean。

## 9. 使用示例

打开欢迎.md，分栏下核对表格、公式、脚注、复选框。

## 10. 验证

TEST-001、TEST-101、TEST-102、TEST-103。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

列表和表格以完整块为单位。脚注跳转使用分栏预览。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-003 · LOG-20261221-004，首版实现。
