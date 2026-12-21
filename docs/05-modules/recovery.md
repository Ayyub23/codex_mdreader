---
id: "MOD-006"
title: "异常恢复"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-007"]
related_modules: []
source_paths: ["src/main/index.ts"]
test_paths: ["tests/e2e/run.mjs"]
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

renderer 通过文档状态变化安排 draft 定时器，主进程 retain 判断 dirty。init 读取草稿优先于命令行和示例。恢复后将比较基线置空，直至主动保存；正常关闭由 closing 与 close 完成确认。关联 REQ-007，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

停输 350 ms 后写单份草稿。保存、放弃或回到基线时清理。

## 7. 异常

异常进程退出保留最后一份落盘草稿。损坏时显示文件位置。

## 8. 安全边界

草稿为当前用户目录中的明文，敏感内容须注意本机访问权限。

## 9. 使用示例

临时配置中编辑，退出进程后重开，选择恢复并核对未保存标记。

## 10. 验证

TEST-007、TEST-012。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

最后 350 ms 内的内容可能丢失。避免多个实例同时编辑。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-006 · LOG-20261221-007，首版实现。
