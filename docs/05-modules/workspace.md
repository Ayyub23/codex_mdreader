---
id: "MOD-013"
title: "窗口、标签与文档归属"
type: "module"
status: "active"
version: "0.3.0"
created: "2026-12-28"
updated: "2026-12-29"
related_requirements: ["REQ-014","REQ-015"]
related_modules: ["MOD-003","MOD-005","MOD-006"]
source_paths: ["src/services/workspace.ts","src/renderer/app.tsx","src/main/index.ts","src/editor/create.ts"]
test_paths: ["tests/integration/workspace.test.ts","tests/e2e/tabs.mjs"]
tags: ["module"]
---
# 窗口、标签与文档归属

## 1. 职责

管理多个窗口的标签和文档所有权。一个文件在整个进程中只保留一个可编辑标签，未命名文档各自独立。

## 2. 源码

主进程在 src/main/index.ts 中维护 desks 与 moving。[工作区服务](../../src/services/workspace.ts) 负责文档初始化、路径比较、书签、草稿和移除逻辑。渲染器是 src/renderer/app.tsx，编辑器序列化见 src/editor/create.ts。

## 3. 输入输出

file 接受动作、文档 ID 和动作参数。主进程向各自窗口发送 Session，包含有序 docs、active、显示偏好和可选 transfer。详细契约见 [Bridge](../06-api/BRIDGE.md)。

## 4. 实现机制

真实路径规范化并忽略大小写。按路径全局查重，ID 标识具体文档。编辑器只挂载活动视图，切换前通过 toJSON 与 historyField 暂存文档、选区及撤销栈，返回时通过 fromJSON 恢复。视图模式、比例和滚动位置随标签保存。

## 5. 调用关系

~~~mermaid
sequenceDiagram
 participant A as 原窗口
 participant M as 主进程
 participant B as 新窗口
 A->>M: move 与编辑状态
 M->>M: 补写草稿并建立待交接记录
 M->>B: init 返回文档和历史
 alt 编辑器构造成功
 B->>M: ready
 M->>A: 移除原标签
 M->>B: 显示窗口
 else 加载失败或超时
 M->>A: 保留原标签并解除冻结
 end
~~~

## 6. 默认值

仅一个应用实例。新文件进入最近聚焦的编辑窗口，已有文件优先切回原标签。菜单和拖放使用发起窗口。主进程一次处理一次窗口移交，超时 15 秒。

## 7. 异常处理

移交失败时销毁临时窗口，原文档仍可编辑。部分文件打开失败不妨碍其他文件。另存目标已在其他标签时停止，转到目标文档。关闭和恢复规则见 [恢复](recovery.md)。

## 8. 安全边界

主进程按发送方 webContents 和 ID 验证归属。预览资源使用文档 ID 做主机名，由主进程校验实际文件路径。打印用隐藏窗口不参加文档路由。

## 9. 使用示例

多选同名笔记，按 Ctrl+Tab 切换。右键选「移到新窗口」，按 Ctrl+Z；再从另一个窗口打开同一路径，焦点应返回原窗口。

## 10. 测试

执行 pnpm run test、pnpm run build、pnpm run test:e2e。TEST-205 验证路径和书签；TEST-207、208、211 通过 Playwright 验证图片尺寸、撤销历史、重复激活、模拟系统打开和交接失败。

## 11. 限制

支持拖出拆窗和拖回标签栏合并。同一文档仍只归一个窗口编辑。重启保留阅读位置，进程内撤销记录不会持久化。大量标签会占用额外内存。

## 12. 修改历史

v0.3.0 合并到已有窗口时失败只撤回待移入标签。见[移交流程](navigation-math.md)，用例 TEST-303、304。

v0.2.0 引入。决策 ADR-010，日志 LOG-20261228-002，提交 3e353b1。
