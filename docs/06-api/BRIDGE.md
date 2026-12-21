---
id: "DOC-API"
title: "进程通信与数据契约"
type: "api"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: ["src/shared/types.ts","src/preload/bridge.ts","src/main/index.ts"]
test_paths: []
tags: ["api"]
---
# 进程通信与数据契约

## 数据定义

共享声明见 [types.ts](../../src/shared/types.ts)，暴露入口为 [preload](../../src/preload/bridge.ts)。渲染进程经 window.reader 调用。文档不传入 Markdown 解析树。

~~~ts
type Doc = {path: string; text: string; dirty?: boolean}
type Session = {doc: Doc; recent: string[]; theme: string}
~~~

空路径表示未命名。recent 为由近到远的本机路径，主题为系统、浅色或深色。草稿路径以主进程当前文件为准。

|方法|参数|返回和约定|
|---|---|---|
|init|无|Promise&lt;Session&gt;，优先恢复，其次命令行文件，最后欢迎页|
|file|action、Doc、可选 arg|Promise&lt;Session 或 null&gt;，取消或忙时为空，IO 异常拒绝|
|draft|Doc|单向，dirty 为真写入，否则清理|
|theme|主题名|单向，更新 prefs.json|
|fullscreen|无|切换窗口全屏|
|export|html 或 pdf、静态 HTML 字符串|异步布尔值，取消为假|
|link|HTTP(S) URL|要求用户确认后调用默认浏览器|
|closing|回调|订阅窗口关闭请求，读取最新 Doc|
|close|Doc|确认放弃后清理草稿并关闭|

## 文件动作

new 清空；open 调用原生文件选择器；recent 接收列表序号；drop 接收 File，由 preload 提取本地路径；save 在当前路径写入，无路径时弹窗；as 始终弹窗。渲染进程不选择覆盖目标的系统路径。写入失败时继续保留编辑内容。

## 数据落点

app.getPath('userData') 下的 prefs.json 保存 recent 和 theme，draft.json 保存单份 Doc。调试使用临时用户目录；不要将真实文件内容写到日志。mdasset://doc/ 通过主进程解析到当前目录，检查真实路径与静态扩展名。未知资源返回 404。
