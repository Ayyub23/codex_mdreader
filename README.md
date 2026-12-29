---
id: "DOC-README"
title: "MDReader"
type: "guide"
status: "active"
version: "0.3.0"
created: "2026-12-21"
updated: "2026-12-29"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["guide"]
---
# MDReader

Windows x64 的本地 Markdown 编辑器和静态网页阅读器。支持中文、三种视图、LaTeX、Mermaid、源码查找与替换、HTML 和 PDF 导出。

v0.2.0 支持 [ChatGPT 多行公式](examples/公式.md)、多标签和多窗口。Ctrl+Tab 切换，右键标签移到新窗口，Ctrl+Q 统一退出后可在一个窗口重新打开文档。

v0.3.0 增加可隐藏的目录树、跨窗口标签合并、扩展管理器和自定义宏。详见 [v0.3.0 版本说明](docs/releases/v0.3.0.md)。本地安装包和便携版都位于 release/v0.3.0，离线扩展放在其中的 extensions 目录中。

## 直接使用

解压 MDReader-Windows-x64.zip 的所有内容，双击 MDReader.exe。首次启动显示可编辑示例。按 Ctrl+O 打开自己的文件。按 Ctrl+/ 查看源码，Ctrl+3 打开分栏。静态 HTML 可引用同目录样式和图片，脚本禁用。阅读可离线进行，在线安装及网络图片需联网。

- [用户手册](docs/09-user-guide/USER_GUIDE.md)
- [Markdown 示例](examples/欢迎.md) 和 [网页示例](examples/网页.html)
- [版本与校验](docs/releases/v0.2.0.md) · [已知问题](docs/10-troubleshooting/KNOWN_ISSUES.md)

## 开发

在 Windows x64 上安装 Git、Node.js 24.24.0、pnpm 11.25.0。用 PowerShell 在项目根目录运行以下命令。

~~~powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run doctor
pnpm.cmd run dev
~~~

关闭窗口后执行 pnpm.cmd run verify，再运行 pnpm.cmd run package:win。完整安装与验证见 [复现手册](docs/08-build/REPRODUCE.md)。源文件已通过 Git 管理，release 和 reports 为本地产物。

## 接续维护

从 [协作约定](AGENTS.md)、[当前状态](PROJECT_STATUS.md) 和 [索引](docs/INDEX.md) 开始。脚本可读取 [需求追踪数据](docs/machine/traceability.json)。Markdown 为编辑来源；变更后重新生成索引。
