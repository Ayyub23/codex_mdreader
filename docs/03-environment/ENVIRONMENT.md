---
id: "DOC-ENV"
title: "工具链与环境"
type: "environment"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["environment"]
---
# 工具链与环境

## 已验证基线

Windows 10 x64 10.0.19045，Git 2.45.2.windows.1，Node.js 24.24.0，pnpm 11.25.0，Electron 42.11.18，Chromium 148.0.7778.280。版本来自 [实测环境](../machine/environment.json)。直接依赖精确版本见 [依赖索引](../machine/dependencies.json)，间接依赖由 pnpm-lock.yaml 固定。

## 准备

安装 Windows x64 版 Node 和 Git。若 pnpm 尚未安装，可在有 npm 的 Node 环境中运行 npm install --global pnpm@11.25.0。重开终端，核对 node -v、pnpm.cmd -v、git --version 和 tar.exe --version。建议使用较短的本地路径且至少留出 4 GB 余量。界面测试需要可交互 Windows 桌面。

包来自 https://registry.npmjs.org/ ，Electron 和打包工具首次获取二进制需要 GitHub Releases。默认使用本机缓存，无强制环境变量。环境代理由本机管理，勿写入仓库。MDR_TEST_DIR 和 MDR_RECOVER 仅供未打包的自动测试覆盖用户目录和模拟恢复，正常运行不要设置。

## 启动方式

pnpm run dev 先构建再启动，修改源码后需要重启。首次下载可能较慢。运行 pnpm run doctor 验证版本和 Electron 可执行文件，成功生成 reports/environment.json。pnpm doctor 本身运行包管理器诊断。
