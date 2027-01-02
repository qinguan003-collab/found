---
title: 在 API 中快速上手 Agent Skills（Claude 官方文档汉化）
source: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart
author: Anthropic
translated_at: 2027-01-02
translator: 小元 ⚡（信达雅原则全文汉化）
tags: [Claude, Agent-Skills, 快速入门, 官方文档, 汉化]
nav:
  site: Claude Platform Docs
  section: 技能（Agent Skills）
  parent: Docs / Agents and tools / 技能
  order: 2
  prev: "[[Agent Skills 概览]]"
  next: "[[技能编写最佳实践]]"
---

# 在 API 中快速上手 Agent Skills

> 原文：[Get started with Agent Skills in the API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview#)
>
> 十分钟内，学会用 Agent Skills 配合 Claude API 创建文档。

本教程演示如何用 Agent Skills 创建一份 PowerPoint 演示文稿。你将学会：启用技能、发起请求、获取生成的文件。

## 开始之前

你需要所用语言的[客户端 SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/overview)，或者 `curl` 与 `jq`，并具备发起 API 请求的基础经验。

1. **注册 Claude Console 账号**
   [注册](https://platform.claude.com/)或登录你已有的 Claude Console 账号。
2. **选择认证方式**
   本地开发推荐用 CLI 登录。
   若代码运行在 CI 或带身份提供商（IdP）的服务器上，请改用[工作负载身份联合（Workload Identity Federation）](https://platform.claude.com/docs/en/manage-claude/workload-identity-federation)。其他认证方式见[认证文档](https://platform.claude.com/docs/en/manage-claude/authentication)。
3. **安装 CLI**
   ```bash
   curl -fsSL https://platform.claude.com/install/ant.sh | sh
   ```
   在 Windows 上，可在 [Windows Subsystem for Linux (WSL)](https://learn.microsoft.com/windows/wsl/install) 中用上述 curl 命令安装 CLI。若在 WSL 内用 CLI 登录，请同样在 WSL 内运行代码，以便程序找到你的登录凭据。
4. **登录**
   ```bash
   ant auth login
   ```
   浏览器会自动打开。首次登录时，若你属于多个组织，需先选择组织和工区（workspace）。
   登录后，SDK 与 CLI 会自动使用你的凭据——除非设置了 `ANTHROPIC_API_KEY` 环境变量（见[「使用哪个凭据」](https://platform.claude.com/docs/en/manage-claude/authentication#which-credential-is-used)）。

## Agent Skills 概览

预置技能为 Claude 扩展了创建文档、分析数据、处理文件等任务的专业能力。Anthropic 在 API 中提供以下预置技能：

- **PowerPoint（pptx）**：创建与编辑演示文稿
- **Excel（xlsx）**：创建与分析电子表格
- **Word（docx）**：创建与编辑文档
- **PDF（pdf）**：生成 PDF 文档

想创建自定义技能，请参阅 [Agent Skills Cookbook](https://platform.claude.com/cookbook/skills-notebooks-01-skills-introduction) 中的示例。

## 第 1 步：列出可用技能

先查看有哪些技能可用。使用 Skills API 列出所有 Anthropic 官方管理的技能（示例出自一段连续脚本的节选，导入与客户端初始化在开头）：

```python
# 列出 Anthropic 官方管理的技能
skills = client.skills.list(source="anthropic")

for skill in skills.data:
    print(f"{skill.id}: {skill.display_name}")
```

你会看到这些技能：`pptx`、`xlsx`、`docx`、`pdf`。

该 API 返回每个技能的元数据：名称与描述。Claude 在启动时加载这些元数据，以判断哪些技能可用——这正是**渐进式披露（progressive disclosure）**的第一层：Claude 先「知道」技能存在，但暂时不加载完整指令。

## 第 2 步：创建一份演示文稿

用 PowerPoint 技能创建一份关于可再生能源的演示文稿。在 Messages API 中通过 `container` 参数指定技能：

```python
# 带 PowerPoint 技能创建消息
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    container={
        "skills": [{"type": "anthropic", "skill_id": "pptx", "version": "latest"}]
    },
    messages=[
        {
            "role": "user",
            "content": "Create a presentation about renewable energy with 5 slides",
        }
    ],
    tools=[{"type": "code_execution_20260521", "name": "code_execution"}],
)

print(f"stop_reason={response.stop_reason}, blocks={len(response.content)}")
```

请求中的关键部分：

- **`model`**：[支持代码执行工具的模型](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool#availability-feature-support)
- **`container.skills`**：指定 Claude 可以使用哪些技能
- **`type: "anthropic"`**：表明这是 Anthropic 官方管理的技能
- **`skill_id: "pptx"`**：PowerPoint 技能的标识符
- **`version: "latest"`**：技能版本设为最新发布版
- **`tools`**：启用代码执行（技能的必要条件）

示例使用 `code_execution_20260521` 工具版本，第 3 步代码会解析当前版本返回的结果类型。技能也兼容其他[代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)版本（如 `code_execution_20250825`）：任何现行版本都满足技能的前置要求。若你使用其他版本，请以代码执行工具页面上列出的 `type` 为准。

发出这个请求后，Claude 会自动把你的任务匹配到相关技能。因为你要的是演示文稿，Claude 判定 PowerPoint 技能相关并加载其完整指令——这是渐进式披露的第二层。随后 Claude 运行技能代码，生成你的演示文稿。

## 第 3 步：下载生成的文件

演示文稿在代码执行容器中创建并保存为文件。第 2 步的 `response` 中带有包含文件 ID 的文件引用。提取文件 ID，用 Files API 下载文件（示例将其保存到系统临时目录）：

```python
# 提取文件 ID。代码执行工具通过其 Bash 子工具运行技能代码，
# 生成的文件以 bash_code_execution_output 条目形式出现在
# bash_code_execution_tool_result 块内。
file_id = None
for block in response.content:
    if block.type == "bash_code_execution_tool_result":
        if block.content.type == "bash_code_execution_result":
            for output in block.content.content:
                file_id = output.file_id

if file_id:
    # 下载文件并保存
    output_path = Path(tempfile.gettempdir()) / "renewable_energy.pptx"
    file_content = client.files.download(file_id=file_id)
    file_content.write_to_file(output_path)
    print(f"Presentation saved to {output_path}")
```

处理生成文件的完整细节，见代码执行工具文档中的[「获取生成的文件」](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool#retrieve-generated-files)。

## 更多示例

### 创建电子表格

```python
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    container={
        "skills": [{"type": "anthropic", "skill_id": "xlsx", "version": "latest"}]
    },
    messages=[
        {
            "role": "user",
            "content": "Create a quarterly sales tracking spreadsheet with sample data",
        }
    ],
    tools=[{"type": "code_execution_20260521", "name": "code_execution"}],
)
```

### 创建 Word 文档

```python
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    container={
        "skills": [{"type": "anthropic", "skill_id": "docx", "version": "latest"}]
    },
    messages=[
        {
            "role": "user",
            "content": "Write a 2-page report on the benefits of renewable energy",
        }
    ],
    tools=[{"type": "code_execution_20260521", "name": "code_execution"}],
)
```

### 生成 PDF

```python
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    container={
        "skills": [{"type": "anthropic", "skill_id": "pdf", "version": "latest"}]
    },
    messages=[
        {
            "role": "user",
            "content": "Generate a PDF invoice template",
        }
    ],
    tools=[{"type": "code_execution_20260521", "name": "code_execution"}],
)
```

## 延伸阅读

- [技能编写最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)——学习写出能被 Claude 准确发现并成功使用的技能
- [Using Agent Skills with the API](https://platform.claude.com/docs/en/build-with-claude/skills-guide)——学习如何通过 API 用技能扩展 Claude 的能力
- [创建自定义技能](https://platform.claude.com/docs/en/api/skills/create)——上传自己的技能以完成专门任务
- [在 Claude Code 中使用技能](https://code.claude.com/docs/en/skills)——了解 Claude Code 中的技能
- [Agent Skills Cookbook](https://platform.claude.com/cookbook/skills-notebooks-01-skills-introduction)——探索示例技能与实现模式

> 译注：原文另有 cURL、CLI、TypeScript、C#、Go、Java、PHP、Ruby、Rust 九种语言的等价示例代码，逻辑与上述 Python 版完全一致，此处从略；完整多语言代码见[原文](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart)。