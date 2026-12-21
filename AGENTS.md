---
id: "DOC-AGENTS"
title: "开发协作规范"
type: "guide"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["guide"]
---
# 开发协作规范

## 进入项目

按顺序读取 [状态](PROJECT_STATUS.md)、[导航](docs/INDEX.md)、[需求](docs/01-requirements/REQUIREMENTS.md)、[路线图](docs/04-development/ROADMAP.md)、[架构](docs/02-architecture/ARCHITECTURE.md)。根据 docs/machine/traceability.json 找到模块、决策、最近日志、源码和测试。先运行 git status --short 与 git log -5 --oneline，保留使用者已有修改。

## 修改边界

- 编辑器只向外传原文。禁止用渲染结果覆盖文档，禁止给网页 Node 权限。保持 preload 接口、类型、主进程处理函数同步。
- 仅在工具链或依赖变更时更新锁文件和环境清单。不得提交密钥、用户草稿、机器私有绝对路径或调试日志。
- 为新需求、缺陷、用例和决策分配未使用的编号。决策被替代后仍保留。测试未运行须说明原因，不写通过。

## 结束开发

1. 在临时文件和独立用户目录验证变更。执行 pnpm run test、pnpm run build、pnpm run test:e2e。
2. 更新模块、状态、变更记录和当天开发日志，记录基准提交、失败尝试、修复、测试和回退。正式测试快照由 pnpm run evidence 生成，先确保工作树中的实现已提交。
3. 执行 pnpm run docs:generate 和 pnpm run verify。查看 git diff，按功能提交相关代码与文档。
4. 发布时执行 pnpm run package:win 与 pnpm run reproduce。复核报告并记录被测提交、ZIP 散列和未测项目。
