---
id: MOD-014
title: "文件导航、跨窗口合并与公式扩展"
type: module
status: active
version: "0.3.0"
created: "2026-12-29"
updated: "2026-12-29"
related_requirements: ["REQ-017","REQ-018","REQ-019","REQ-020","REQ-021"]
related_modules: ["MOD-013","MOD-001"]
source_paths: ["src/services/tree.ts","src/renderer/tree.tsx","src/main/index.ts","src/main/math.ts","src/preload/bridge.ts","src/shared/types.ts","src/shared/math.ts","src/renderer/app.tsx","src/renderer/manager.tsx","src/markdown/formula.ts","src/markdown/parser.ts","src/markdown/science.ts","src/markdown/drawing.ts","src/services/extensions.ts","scripts/extensions.mjs"]
test_paths: ["tests/integration/v03.test.ts","tests/e2e/updates.mjs"]
tags: ["module"]
---
# 文件导航、跨窗口合并与公式扩展

## 1. 使用入口

左侧选择文件，或从更多菜单进入 LaTeX 扩展与宏。参见[使用手册](../09-user-guide/USER_GUIDE.md)。

## 2. 文件范围

主进程按所属窗口中的文档 ID 解析根目录，逐层进入上级。普通列表按展开状态读取，输入搜索词后递归匹配文件名，不搜索正文。

## 3. 路径复核

只列出 Markdown 和文件夹，跳过符号链接。打开前复核真实路径，已有标签通过 locate 聚焦。未命名文档提示先保存。

## 4. 拖放

捕获指针并以内容区为基准换算坐标。主进程按窗口焦点次序匹配标签栏及插入点，正文或侧栏取消。外部文件拖放沿用系统文件路径。

## 5. 移交事务

源窗口继续负责草稿和查重。已有目标窗口仅在快照内插入待接收的文档，确认移交编号和文档 ID 后才提交。失败时只销毁专为这次移交创建的窗口。

## 6. 扩展安装

scripts/extensions.mjs 生成四个声明式数据包。维护者修改数据时须复核后运行 node scripts/extensions.mjs --update。普通构建会检查清单是否过期。

## 7. 信任边界

项目 Releases 和离线选择器共用 64 KiB 包上限、固定版本和 SHA-256 清单。批量校验成功后原子替换本机配置。没有下载执行任意 JavaScript 或 TeX 的接口。

## 8. 宏配置

主进程保存全局默认及按路径规范化的文档设置。未命名文档设置随脏草稿恢复。另存为时复制已有覆盖项，外部改名后请重新导入。

## 9. 冲突

宏定义冲突在导入前解决。单位与括号的同名命令按参数区分。无法解析的公式回退源码，避免错误修改编辑器文档。

## 10. 绘图

直链分子和坐标图使用有限语法生成 SVG，不执行用户脚本。经过原有预览清理流程进入即时视图、分栏和导出。

## 11. 验收

TEST-301 至 TEST-313 的适用范围、实测与待测项见[测试计划](../07-testing/TEST_PLAN.md)。在线渠道与多屏缩放单独验证。

## 12. 回退

关闭相关扩展可恢复源码显示。版本回退先另存未完成的文档并备份用户配置，再使用保留的旧版本。
