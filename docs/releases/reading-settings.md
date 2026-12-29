---
id: REL-004
title: "v0.4.0 Windows x64 阅读设置更新"
type: release
status: active
version: "0.4.0"
created: "2026-12-29"
updated: "2026-12-29"
related_requirements: ["REQ-022","REQ-023","REQ-024"]
related_modules: ["MOD-010"]
source_paths: []
test_paths: []
tags: ["release"]
---
# v0.4.0 Windows x64 阅读设置更新

本地发行版新增标签缩放、全界面主题、分区配色和主题文件。安装版运行 MDReader-Setup-0.4.0-x64.exe，可自选目录。免安装版完整解压 MDReader-Windows-x64.zip 后启动 MDReader.exe。离线扩展继续使用兼容的 0.3.0 规则包。详见[使用手册](../09-user-guide/USER_GUIDE.md)和[验证记录](../devlog/2026-12/2026-12-29-002-reading.md)。

## 本地发行验证

被测提交 8ed80ca。Windows x64，Electron 42.11.18，压缩级别 3。独立克隆通过冻结安装、完整校验、打包及解压运行。19 项单元及集成、29 项开发版窗口测试通过。本地和独立克隆的免安装 ZIP 各通过 27 项窗口测试。

安装包内程序与本地 ZIP 共有的 83 个文件散列完全一致。安装包另外包含 elevate.exe。提取安装包内程序后验证启动、版本、缩放及主题切换。未执行安装向导、卸载或跨版本升级。未配置代码签名证书，未上传远端。

|文件|SHA-256|
|---|---|
|安装版|29950ba2be023a733d386229021a39f9be8065b616103701ef772c19784852f6|
|免安装版|b249a534525bf597efa7f0beea52d17f19d0c435c2b7371641d70ad3a0fa5d82|
|独立克隆 ZIP|5bebef52c62ec92e8701b08fa34278537ee1675d9e5a92d7363efcfeef5ecbca|

独立构建的 ZIP 散列不同。对比 app.asar 内部条目，只有 dist/index.html 换行符不同。
