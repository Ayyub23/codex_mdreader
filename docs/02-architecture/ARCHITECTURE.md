---
id: "DOC-ARCH"
title: "架构与数据流"
type: "architecture"
status: "active"
version: "0.2.0"
created: "2026-12-21"
updated: "2026-12-28"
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
 participant R as 活动窗口
 participant M as 主进程
 U->>R: Ctrl+O
 R->>M: 请求打开
 M->>M: 规范化路径并查重
 alt 已打开
 M->>M: 激活所属窗口和标签
 else 新文档
 M-->>R: Session 含有序标签和活动 ID
 end
 U->>R: 编辑
 R->>M: 文档 ID、修订号与原文
 R->>R: 延迟 150 ms 刷新预览
 M->>M: 停输 350 ms 汇总草稿
 U->>R: Ctrl+S
 R->>M: 保存活动文档
 M->>M: 比对磁盘版本并替换文件
 M-->>R: 更新基线
~~~

## 不变量

每份文档仅有一个所属窗口。主进程管理归属与路径，编辑器只保存原文。切换标签保存选区、视口、历史，切换模式原地重配置。跨窗口接管见 [时序图](../05-modules/workspace.md)。预览 HTML 经清理、隔离，静态资源按文档 ID 解析。退出前按范围确认，正常恢复与异常草稿分开处理。
