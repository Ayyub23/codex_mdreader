---
id: "MOD-006"
title: "异常恢复"
type: "module"
status: "active"
version: "0.2.0"
created: "2026-12-21"
updated: "2026-12-28"
related_requirements: ["REQ-007","REQ-016"]
related_modules: []
source_paths: ["src/services/workspace.ts","src/main/index.ts"]
test_paths: ["tests/integration/workspace.test.ts","tests/e2e/tabs.mjs","tests/e2e/run.mjs"]
tags: ["module"]
---
# 异常恢复

## 1. 职责

异常中断时保留最后一次已落盘编辑，防止自动覆盖原文件。

## 2. 源码

[src/main/index.ts](../../src/main/index.ts)

## 3. 输入与输出

窗口把 dirty、path、text 传给主进程。

## 4. 原理

启动时若 draft.json 存在，提示恢复或放弃。

## 5. 调用关系

主进程汇总各窗口的未保存文档。关标签、关窗口和退出分别检查对应范围。全部保存逐份执行，取消或失败即中止关闭，已保存的文件不回滚。正常退出时写入具名文档书签，重启在一个窗口打开。

## 6. 默认配置

停输 350 ms 后将未保存文档汇总写入 draft.json。保存、放弃或回到基线时清理。

## 7. 异常

异常进程退出保留最后一份落盘草稿。损坏时显示文件位置。

## 8. 安全边界

草稿为当前用户目录中的明文，敏感内容须注意本机访问权限。

## 9. 使用示例

临时配置中编辑，退出进程后重开，选择恢复并核对未保存标记。

## 10. 验证

TEST-204、TEST-209、TEST-210、TEST-212、TEST-007、TEST-012。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

最后 350 ms 内的内容可能丢失。正常退出后不保留未命名且放弃的文档。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-006 · LOG-20261221-007，首版实现。

2026-12-28 · ADR-011 · LOG-20261228-002，增加批量关闭和会话书签。
