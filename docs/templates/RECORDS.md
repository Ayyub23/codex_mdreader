---
id: "TPL-RECORD"
title: "模块、决策与缺陷模板"
type: "template"
status: "active"
version: "0.1.0"
created: "2026-12-21"
updated: "2026-12-21"
related_requirements: []
related_modules: []
source_paths: []
test_paths: []
tags: ["template"]
---
# 模块、决策与缺陷模板

复用 [开发记录元数据](DEVELOPMENT.md)，替换 id、type、日期、路径及关联编号。ID 永不复用；旧记录废弃后保留。Front Matter 校验以 [文档 Schema](../machine/schemas/document.json) 为准。

## 模块

新建 docs/05-modules/英文名.md，type 为 module，ID 为 MOD 加三位编号。以下每一项用独立二级标题。保留调用方与被调用函数、实际输入输出、默认值和出错后用户可见行为。

职责 → 源码位置 → 输入输出 → 核心机制 → 调用关系 → 默认配置 → 异常处理 → 安全边界 → 示例 → 测试 → 限制 → 历史与 ADR。

## 决策

type 为 decision，ID 为 ADR 加三位编号。填写状态、背景和限制、对比方案、选择依据、已知代价、验证方法、替代哪个决定及复核时机。旧文件标注后继编号。

## 缺陷

type 为 issue，ID 为 BUG 加三位编号。记录严重程度、影响范围、操作环境、最小输入、重现步骤、预期与实际、原因、修复提交、回归用例和未覆盖分支。若不能重现，保留状态及已尝试的条件。

## 需求

在 REQUIREMENTS.md 的 records 中按 [追溯 Schema](../machine/schemas/trace.json) 增加对象并更新展示表格。填写 id、task、module、adr、log、tests、release、status、title 和 acceptance。done 必须有通过证据，未验证用 review，计划用 planned。
