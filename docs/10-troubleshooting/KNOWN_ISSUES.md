---
id: "DOC-BUG"
title: "已知问题与排查"
type: "issues"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["issues"]
---
# 已知问题与排查

## BUG-001 · 已修复 · 中等

Windows 10 初版欢迎页的加粗文字独占一行。原因为全局 strong 应用 flex。6ddeaea 已收窄选择器。重跑 pnpm test:e2e，查看 reports/start.png，第一段粗体应与正文同行。

## 已知边界

- 即时模式点击进入块首，列表和表格按整块编辑。脚注跳转与复杂 CSS 请用 Ctrl+3。大文件每次编辑需要重新解析，优先用 Ctrl+2。
- 只读写 UTF-8。先备份混合换行或特殊编码文件。文件被其他程序锁定时先另存为。
- iframe 禁止 JS。网页样式丢失时，检查 CSS 是否与 HTML 在同目录或子目录，避免绝对盘符和父目录引用。网络图片会联系外部站点。
- 草稿保存在用户配置目录的 draft.json。恢复前可复制备份，最后一次停输不足 350 ms 的内容可能未写入。避免多实例编辑同一文件。
- ZIP 未签名。只运行来源可确认且校验一致的版本。PDF 依赖本机字体，远程图片离线可能缺失。
- 尚需人工走查 Windows 中文输入法组合、拖放、极长文档连续输入、PDF 跨页与不同缩放屏幕。自动化直接插入中文，未模拟输入法候选窗。

## 构建排查

若依赖脚本被拦截，检查 pnpm-workspace.yaml 与锁文件，勿统一放开所有脚本。Electron 首次定位会下载二进制；检查 GitHub 连接、代理与缓存。窗口测试需要交互桌面。404 若来自测试中的无效图片 x 属预期。
