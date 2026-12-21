---
id: "DOC-USER"
title: "MDReader 使用手册"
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
# MDReader 使用手册

## 开始阅读

1. 保留整个解压目录。在资源管理器双击 MDReader.exe。默认打开内置示例，另存后才会创建个人文件。
2. 点工具栏文件夹，选择 Markdown、TXT 或 HTML。也可把文件拖到编辑区。左边显示标题和最近打开的 10 个文件。点标题定位，点左上角按钮折叠侧栏。
3. 即时视图下点击段落、列表、表格或代码块进入源码编辑，光标移出后重新排版。点击代码块的复制按钮可复制代码。
4. 右上角主题按钮按系统、浅色、深色切换。底栏显示修改状态、非空白字符数、编码、文档类型和缩放比例。

## 常用按键

|操作|按键|
|---|---|
|即时、源码、分栏|Ctrl+1、Ctrl+2、Ctrl+3|
|源码与上次阅读视图|Ctrl+/|
|新建、打开、保存、另存|Ctrl+N、Ctrl+O、Ctrl+S、Ctrl+Shift+S|
|查找或替换|Ctrl+F 或 Ctrl+H，使用搜索面板第二行|
|加粗、斜体、链接|选中文本后 Ctrl+B、Ctrl+I、Ctrl+K|
|撤销、重做|Ctrl+Z、Ctrl+Y|
|大纲开关|Ctrl+Shift+L|
|专注与退出|Ctrl+Shift+F、Esc|
|全屏|F11|
|放大、缩小、还原|Ctrl++、Ctrl+-、Ctrl+0|

## 预览网页

打开 resources/examples 目录下的网页.html。在左侧修改 h1 文字或字号，停输约 150 ms 后观察右侧。拖动中线调节宽度。完整 HTML 只提供源码与分栏。新建网页时先选择另存为，输入带 .html 的文件名并选择 HTML 类型。

Markdown 中直接写 HTML 即可渲染；若只展示代码，把它放在带 html 标记的围栏中。本地图片可写成 ![叶片](../../examples/leaf.svg)，实际文档请使用相对文件所在目录的路径。外部图片可能联网。打开外部网页链接前会询问。

## 保存、恢复和导出

底部显示未保存时按 Ctrl+S。关闭时选择返回编辑即可继续保存。发生异常后重新打开程序，选择恢复，再另存一份核对。草稿不是历史版本。

在右上角更多菜单选择导出 HTML 或 PDF。HTML 保留图片和样式引用，一起移动相关资源。PDF 使用 A4，打印前请核对长代码、表格分页和网络图片。导出不改变原文的保存状态。
