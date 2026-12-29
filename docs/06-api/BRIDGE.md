---
id: "DOC-API"
title: "窗口通信与数据契约"
type: "api"
status: "active"
version: "0.2.0"
created: "2026-12-28"
updated: "2026-12-28"
related_requirements: []
related_modules: []
source_paths: ["src/shared/types.ts","src/main/index.ts","src/preload/bridge.ts","src/services/workspace.ts"]
test_paths: []
tags: ["api"]
---
# 窗口通信与数据契约

## 内部接口 v0.2.0

[共享声明](../../src/shared/types.ts) 定义主进程和渲染器的边界。[preload](../../src/preload/bridge.ts) 只暴露 window.reader。v0.1.0 的单文档 Session、draft、closing 和 close 入口已替换，安装包内三个入口需要一起构建。

~~~ts
type Position = { zoom?: number; mode: number; last: number; top: number; ratio: number }
type Doc = Position & {
  id: string; path: string; text: string; title: string
  dirty: boolean; baseline: string | null; revision: number
}
type Session = {
  docs: Doc[]; active: string; recent: string[]; theme: string; palettes: SavedTheme[]; generation: number
  transfer?: unknown; message?: string
}
~~~

id 为本次运行生成的 UUID，空路径表示未命名。mode 为 0 即时、1 源码、2 分栏。last 是返回源码前最近的阅读模式，top 为编辑滚动像素，ratio 为分栏百分比。baseline 是最近已读或保存的原文，恢复草稿时为 null。revision 单调增长，旧编辑消息被忽略。

## 调用表

|方法|输入|返回与副作用|
|---|---|---|
|init|无|异步取本窗口 Session|
|session|回调|订阅主进程发来的完整窗口快照，按 active 重建或切换视图|
|file|动作、文档 ID、可选参数|Promise<void>，成功后按需推送 session，用户取消保持当前界面，IO 错误拒绝|
|edit|ID、原文、修订号|更新内存和 dirty，350 ms 防抖写入草稿|
|position|ID、Position、是否补写|保存位置，切换时立即写入变化|
|ready|ID|目标窗口完成编辑器初始化后确认接管|
|theme / colors|save、import、export 请求及主题库通知|仅成功保存才广播 colors，导入返回候选方案|
|fullscreen|无|切换当前窗口全屏|
|export|ID、html 或 pdf、清理后的静态 HTML|异步返回布尔值，取消为假，禁止覆盖已打开的文档|
|link|HTTP(S) URL|用户确认后打开外部浏览器|

## 文件动作和所有权

new 创建标签，window 新建独立窗口，open 使用多选对话框，drop 将 File 数组交给 preload 转换为路径，recent 接受最近列表中的路径。select 和 close 的 ID 是目标标签。save、as 操作对应文档；move 携带 CodeMirror 序列化状态，未加载过的标签携带 true 请求首次初始化。quit 对所有编辑窗口执行一次退出检查。

主进程以 IPC 发送者查找窗口，核对文档归属。mdasset://文档ID/ 下只解析当前文档目录中的静态资源。窗口转移以 ready 为界，15 秒超时或目标加载失败时撤销交接。

## 用户目录

- prefs.json 保留 recent，theme 取内置名称或自定义 ID。palettes 保存主题，generation 防止旧窗口覆盖新设置。旧版缺失字段使用空列表与零。position 可传 zoom，书签与异常草稿均不写入。
- session.json 保存具名文档路径、Position 和 active 标志。启动时按顺序重新读取磁盘内容。
- draft.json 采用 version 2 和 docs 数组。每项包含 path、title、text。旧版单对象先转换为一项再询问恢复，损坏文件尝试另存副本。没有待保存内容时清理草稿。
