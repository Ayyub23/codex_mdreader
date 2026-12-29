---
id: "DOC-BUILD"
title: "从 Git 到免安装 ZIP"
type: "guide"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: ["scripts/bootstrap.ps1","scripts/reproduce.mjs","electron-builder.yml"]
test_paths: []
tags: ["guide"]
commands: ["doctor","dev","lint","typecheck","test","test:e2e","evidence","docs:generate","docs:check","build","package:win","verify","reproduce"]
---
# 从 Git 到免安装 ZIP

## 准备源代码

按 [环境手册](../03-environment/ENVIRONMENT.md) 准备 Windows、工具链和交互桌面。若收到 Git bundle，可在其所在目录执行以下命令。已有仓库可从第二行的目录切换开始。使用源代码 ZIP 时跳过 Git 操作，独立克隆与证据采集需要 Git 历史。

~~~powershell
git clone .\MDReader.bundle .\mdreader-clean
Set-Location .\mdreader-clean
git rev-parse HEAD
git status --short
pnpm.cmd install --frozen-lockfile
pnpm.cmd run verify
pnpm.cmd run package:win
Get-FileHash -Algorithm SHA256 .\release\v0.4.0\MDReader-Windows-x64.zip
~~~

简化流程可在根目录运行 .\scripts\bootstrap.ps1。它顺序执行冻结安装、验证、打包，每步检查退出码。pnpm 在 PowerShell 中若遇到脚本策略限制，直接用 pnpm.cmd。

## 标准命令

|根目录命令|效果|
|---|---|
|pnpm run doctor|校验本机工具链并记录环境|
|pnpm run dev|生成 dist 并启动开发版|
|pnpm run lint|Biome 检查 src、scripts 和 tests|
|pnpm run typecheck|TypeScript 静态检查，不发射文件|
|pnpm run test|Vitest 单元和集成测试，生成 reports/unit.json|
|pnpm run test:e2e|对已构建的 dist 执行真实 Electron 自动化，输出 reports/e2e.json 和截图|
|pnpm run evidence|收集本机完整通过的测试、运行时版本和 Git 基线，刷新文档证据|
|pnpm run docs:generate|从 Markdown 和锁文件更新文档导航及 JSON 索引|
|pnpm run docs:check|只读方式比对导航、元数据、关系、证据与依赖版本|
|pnpm run build|Vite 和 esbuild 生成 dist|
|pnpm run package:win|构建 Windows x64 ZIP、NSIS 安装程序和离线包|
|pnpm run verify|依次执行项目诊断、静态检查、测试、构建、窗口测试和文档校验|
|pnpm run reproduce|在临时克隆验证 Git HEAD，打包、解压、再测试|

## 隔离复现与验收

1. 明确被测版本并提交代码。执行 pnpm.cmd run reproduce。脚本将当前 HEAD 克隆到 项目 reports 下新的 mdr- 目录，忽略未提交内容，不使用源目录的 node_modules。允许使用本机下载缓存。
2. 冻结安装、综合验证。若中断，先检查 reports/reproduce.json 的最后一步 code 和 tail。对照锁文件和 Node 版本，检查 GitHub、代理和可写磁盘空间。
3. 从验证过的 dist 调用 electron-builder，在独立目录中生成 ZIP。使用 tar.exe 解到 release 下，直接运行解压出的程序，测试配置指向独立临时用户目录。
4. 查看 reports/reproduce.md 和 reports/reproduce.json。success=true 表示完整流程退出成功。sha256 对应独立包；identical 仅在当前项目已有对照包时出现。时间戳、构建目录和打包元数据会影响二进制哈希。
5. 从解压后的程序打开 resources/examples/网页.html，修改颜色并确认 CSS 刷新。按 Ctrl+O 选择 Markdown 测试视图切换，手工查看 PDF 分页。临时克隆保留用于排错，路径在终端最后一行。

## 发布及回退

发布包位于 release/v0.4.0，复现步骤解压到独立副本的 release 目录。二进制不纳入 Git，发布前用 Get-FileHash 写出单独校验文件。使用 git bundle create release/MDReader.bundle --all 保存历史。回退在新目录检出旧提交并重建，保留原项目和未保存草稿。
