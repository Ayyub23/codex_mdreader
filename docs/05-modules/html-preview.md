---
id: "MOD-004"
title: "HTML 兼容"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-HTML-001"]
related_modules: []
source_paths: ["src/preview/render.ts"]
test_paths: ["tests/e2e/run.mjs"]
tags: ["module"]
---
# HTML 兼容

## 1. 职责

将文档转为受限静态页面，并支持图表和本地资源。

## 2. 源码

[src/preview/render.ts](../../src/preview/render.ts)

## 3. 输入与输出

输入 text、html、dark，输出完整静态 HTML。

## 4. 原理

DOMPurify 清理整页后合并样式、正文和图表。

## 5. 调用关系

page 选择原始 HTML 或 md.render，再调用 clean 和 diagrams。clean 重写资源地址；diagrams 延迟加载 Mermaid。iframe 加载后 interact 绑定代码复制与链接，导出复用静态字符串。关联 REQ-HTML-001，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

iframe 只开 allow-same-origin 以便父页面同步滚动。资源基址 mdasset://doc/。

## 7. 异常

资源失败返回 404，Mermaid 失败显示源码。

## 8. 安全边界

禁止脚本、事件、表单、嵌套页和弹窗。网络图片可能发出请求。

## 9. 使用示例

打开网页.html，检查绿色背景及叶片图标。

## 10. 验证

TEST-021、TEST-023。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

外部脚本和动态组件不会运行。相对资源限定在当前文档目录树。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-004 · LOG-20261221-005，首版实现。
