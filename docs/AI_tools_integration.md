# AI 编程工具集成指南

本文档介绍如何将 Miniprogram Skill 集成到各种 AI 编程工具中。

## 1. Google Antigravity

### 对接方式

在对话中声明：
> "请读取 `d:\CusorFile\miniprogram skill` 目录，将其作为我的**小程序开发 SOP**。后续所有小程序开发任务请参考其中的 Intent 定义执行。"

### 工作流集成

在项目中创建 `.agent/workflows/miniapp.md`：
```markdown
---
description: 使用 Miniprogram Skill 开发小程序
---
1. 读取 `d:\CusorFile\miniprogram skill\skill.json` 获取 Intent 列表。
2. 根据用户需求匹配 Intent。
3. 按照 Intent 的 input_schema 收集参数。
4. 执行并返回 envelope JSON 格式的结果。
```

---

## 2. Cursor

### 使用 .cursorrules

在项目根目录创建 `.cursorrules`：
```markdown
# Miniprogram Skill Integration

When developing WeChat Mini Programs:
- Follow Intent definitions in `d:\CusorFile\miniprogram skill\intents/`
- Prioritize native components over custom implementations
- Use design tokens from `templates/design-tokens.json`
- Output code in the standard envelope JSON format
```

### 使用 @ 引用

在对话中引用 Intent 定义：
```
@d:\CusorFile\miniprogram skill\intents\init_miniapp_project.json
请按照这个 Intent 初始化一个小程序项目
```

---

## 3. Claude Code

### 系统提示词

```bash
claude --system-prompt "You are an expert WeChat Mini Program developer. Follow the SOP defined in d:\CusorFile\miniprogram skill. Always check intents/ for task specifications."
```

### 直接读取

```
/read d:\CusorFile\miniprogram skill\skill.json
/read d:\CusorFile\miniprogram skill\intents\generate_page_from_ui_mock.json
Please execute this intent for my product detail page.
```

---

## 4. Trae

### 工作区索引

将 `miniprogram skill` 文件夹添加到 Trae 的工作区中。

### 自定义指令

> "所有小程序代码生成任务必须遵循 `miniprogram skill/intents` 下的规范。优先使用原生组件，输出 envelope JSON 格式。"

---

## 5. CodeBuddy

### 知识库配置

将 `d:\CusorFile\miniprogram skill` 添加为本地知识库。

### 终端执行

如果 Skill 提供了执行引擎，可在终端中直接调用：
```bash
# Python 版本
python executor/python/executor.py init_miniapp_project -p '{"project_name": "my-app"}'

# Node.js 版本
node executor/nodejs/cli.js init_miniapp_project -p '{"project_name": "my-app"}'
```

---

## 输出格式标准

所有 AI 工具生成的结果应遵循统一的 envelope JSON 格式：

```json
{
  "status": "success",
  "human_readable": "## 项目初始化完成\n\n生成了 10 个文件...",
  "artifacts": [
    { "path": "app.json", "content": "...", "language": "json" },
    { "path": "pages/index/index.wxml", "content": "...", "language": "wxml" }
  ],
  "metadata": {
    "estimated_time_min": 5,
    "tags": ["miniapp", "init"],
    "license_notes": ""
  }
}
```
