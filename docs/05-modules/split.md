---
id: "MOD-008"
title: "实时分栏"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-HTML-002"]
related_modules: []
source_paths: ["src/renderer/app.tsx"]
test_paths: ["tests/e2e/run.mjs"]
tags: ["module"]
---
# 实时分栏

## 1. 职责

将每次编辑的最新快照映射到可滚动的独立预览区域。

## 2. 源码

[src/renderer/app.tsx](../../src/renderer/app.tsx)

## 3. 输入与输出

文本和视图状态经 useEffect 进入 page，结果写入 iframe.srcdoc。

## 4. 原理

150 ms 防抖，60 ms 滚动来源锁，拖动范围 22% 至 78%。

## 5. 调用关系

useEffect 以文本、路径、模式和明暗为依赖，延时执行 page。清理钩子设置 stale 并取消计时。loaded 读取 scrollingElement，sync 按 scrollTop 与可滚动高度的比值设置另一边位置。关联 REQ-HTML-002，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

150 ms 防抖，60 ms 滚动来源锁，拖动范围 22% 至 78%。

## 7. 异常

过期渲染结果丢弃，短文档用非零分母。

## 8. 安全边界

父页面处理点击与滚动，子页面不能执行脚本。

## 9. 使用示例

输入标题，停顿后确认右侧更新。拖动分隔条测试宽度。

## 10. 验证

TEST-022、TEST-023。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

同步按滚动比例，图文高度差大时无法逐行对齐。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-005 · LOG-20261221-005，首版实现。
