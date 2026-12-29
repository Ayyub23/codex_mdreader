---
id: "MOD-007"
title: "独立构建"
type: "module"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: ["REQ-008"]
related_modules: []
source_paths: ["scripts/reproduce.mjs"]
test_paths: ["scripts/reproduce.mjs"]
tags: ["module"]
---
# 独立构建

## 1. 职责

检验一次提交能否在全新的源码目录安装、构建并运行。

## 2. 源码

[scripts/reproduce.mjs](../../scripts/reproduce.mjs)

## 3. 输入与输出

读取 Git HEAD 和锁文件，输出 reports/reproduce.json、Markdown 以及临时目录 ZIP。

## 4. 原理

使用独立本地克隆和reports 临时目录，复用下载缓存。

## 5. 调用关系

git rev-parse HEAD 固定版本。run 记录每步退出码、尾部输出和耗时，再校验打包得到的 ZIP、用 tar 解压并启动其中的 MDReader.exe。finally 写 Markdown 及 JSON，失败也保留上一步信息。关联 REQ-008，详见 [架构](../02-architecture/ARCHITECTURE.md)。

## 6. 默认配置

使用独立本地克隆和reports 临时目录，复用下载缓存。

## 7. 异常

命令非零立即停止，finally 写出失败步骤。

## 8. 安全边界

只运行可信版本，报告发布前复查路径和输出。

## 9. 使用示例

执行 pnpm run reproduce，检查 success 和解压运行结果。

## 10. 验证

TEST-008。执行 pnpm run reproduce。

## 11. 限制

需要图形桌面、Git 和网络或完整缓存，ZIP 时间戳可能不同。

## 12. 修改历史

2026-12-21 · v0.1.0 · ADR-008 · LOG-20261221-009，首版实现。

2026-12-29 · v0.4.0 · 复现脚本将输出、解压及对照路径切换到 release/v0.4.0。见[发行验证](../releases/reading-settings.md)。
