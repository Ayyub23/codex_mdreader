---
id: "MOD-005"
title: "本地文件"
type: "module"
status: "active"
version: "0.2.0"
created: "2026-12-21"
updated: "2026-12-28"
related_requirements: ["REQ-006"]
related_modules: []
source_paths: ["src/services/files.ts"]
test_paths: ["tests/e2e/run.mjs","tests/integration/files.test.ts"]
tags: ["module"]
---
# 本地文件

## 1. 职责

提供 UTF-8 文本读取、同目录写入替换和静态资源解析。

## 2. 源码

[src/services/files.ts](../../src/services/files.ts)

## 3. 输入与输出

绝对路径输入，经 UTF-8 解码得到 text。

## 4. 原理

保存写同目录临时文件，再 rename 到目标。

## 5. 调用关系

file IPC 确定路径后调用 load。保存时先比对 文档各自的 baseline，再调用 write 以 wx 建立随机临时文件，renameSync 替换，finally 清理残留文件。resource 用 realpathSync 解析根和目标，path.relative 排除外部路径。关联 REQ-006，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

最近列表去重，最多 10 条。打开只接受 md、markdown、html、htm、txt。

## 7. 异常

读取失败保持当前内容，保存前检查外部变化。取消对话框时保留原标签和修改。

## 8. 安全边界

资源经真实路径和扩展名检查，拒绝目录逃逸。

## 9. 使用示例

将含中文和 BOM 的文件另存，比较字节。

## 10. 验证

TEST-006、TEST-105、TEST-106。执行 pnpm run test 和 pnpm run test:e2e，另人工复核示例。

## 11. 限制

只处理本地文件，原子替换可能受目录权限或锁定影响。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-006 · LOG-20261221-003，首版实现。

2026-12-28 · ADR-010 · 全局按路径去重。
