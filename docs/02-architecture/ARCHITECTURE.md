---
id: "DOC-ARCH"
title: "架构与数据流"
type: "architecture"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["architecture"]
---
# 架构与数据流

## 进程边界

~~~mermaid
flowchart LR
 A[磁盘] <--> B[Electron 主进程]
 B <--> C[preload Bridge]
 C <--> D[React]
 D <--> E[CodeMirror EditorState]
 E --> F[Markdown 解析]
 F --> G[块装饰]
 F --> H[DOMPurify]
 D -->|HTML| H
 H --> I[iframe]
 H --> J[导出]
~~~

Vite 打包 React 入口。esbuild 单独输出主进程与 preload 的 CommonJS 文件。Electron 只加载本地 index.html，无开发服务器依赖。主进程创建窗口、注册协议、读写偏好，renderer 不持有 Node 文件接口。

## 打开与编辑

~~~mermaid
sequenceDiagram
 participant U as 用户
 participant R as React
 participant M as 主进程
 U->>R: Ctrl+O
 R->>M: file(open, doc)
 M->>M: 选择、UTF8 解码、确认放弃修改
 M-->>R: Session 或 null
 R->>R: 建立编辑器与比较基线
 U->>R: 输入
 R->>R: 150ms 后刷新预览
 R->>M: 350ms 后写草稿
 U->>R: Ctrl+S
 R->>M: file(save, doc)
 M->>M: 比对磁盘版本并替换文件
 M-->>R: 已保存的 Session
~~~

## 不变量

保存只使用编辑器文本。切换模式不重建视图，打开新文件才清空旧历史。Markdown 产生的 HTML 经过清理；独立网页用相同沙箱。图表经 Mermaid 转为静态 SVG。页面更新检查旧任务是否过期。保存与关闭由主进程对话框仲裁，取消保留草稿。
