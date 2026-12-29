---
id: "MOD-001"
title: "Markdown 阅读"
type: "module"
status: "active"
version: "0.2.0"
created: "2026-12-21"
updated: "2026-12-28"
related_requirements: ["REQ-001","REQ-013"]
related_modules: []
source_paths: ["src/markdown/formula.ts","src/markdown/parser.ts"]
test_paths: ["tests/unit/formula.test.ts","tests/e2e/tabs.mjs","tests/e2e/run.mjs","tests/unit/parser.test.ts"]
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

解析结果保留前后引用上下文。formula.ts 在围栏规则之前匹配配对的块界符、数学环境和 math 围栏，行内规则先于 Markdown 转义。保留美元行内规则。KaTeX 禁用信任，尺寸上限 30，异常时转义显示原文。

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

打开公式.md 验证分式并导出。TEST-201 至 TEST-203、TEST-206、TEST-001、TEST-101、TEST-102、TEST-103。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

仅支持 KaTeX 语法子集，普通方括号保留给 Markdown。列表和表格以完整块为单位。脚注跳转使用分栏预览。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-003 · LOG-20261221-004，首版实现。

2026-12-28 · ADR-009 · LOG-20261228-001，新增多行公式。
