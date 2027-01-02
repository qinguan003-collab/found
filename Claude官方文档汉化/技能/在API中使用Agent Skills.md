---
title: 在 API 中使用 Agent Skills（Claude 官方文档汉化）
source: https://platform.claude.com/docs/en/build-with-claude/skills-guide
author: Anthropic
translated_at: 2027-01-02
translator: 小元 ⚡（信达雅原则全文汉化）
tags: [Claude, Agent-Skills, Skills-API, 官方文档, 汉化]
nav:
  site: Claude Platform Docs
  section: 技能（Agent Skills）
  parent: Docs / Agents and tools / 技能
  order: 5
  prev: "[[企业级技能治理]]"
  next: 
---

# 在 API 中使用 Agent Skills（Using Agent Skills with the API）

> 原文：[Using Agent Skills with the API](https://platform.claude.com/docs/en/build-with-claude/skills-guide)
>
> 学习如何通过 API 用技能扩展 Claude 的能力。

Agent Skills 通过组织有序的指令、脚本与资源文件夹来扩展 Claude 的能力。本指南演示如何经 API 使用预置技能与自定义技能，以及如何创建和管理自定义技能。

> **注**：完整 API 参考（含请求/响应 schema 与全部参数）见：
> - [技能管理 API 参考](https://platform.claude.com/docs/en/api/skills/list)——技能的增删改查（CRUD）
> - [技能版本 API 参考](https://platform.claude.com/docs/en/api/skills/versions/list)——版本管理

## 快捷入口

- **[在 API 中快速上手 Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart)**：十分钟内学会用 Claude API 创建文档
- **[技能编写最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)**：写出能被 Claude 准确发现并成功使用的技能

## 总览

> **注**：想深入了解 Agent Skills 的架构与真实应用，可阅读工程博客《[Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)》。

技能通过[代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)与 Messages API 集成。无论是 Anthropic 管理的预置技能，还是你上传的自定义技能，集成方式完全一致：都需要代码执行，都用同一个 `container` 结构。

### 使用技能

无论来源如何，技能在 Messages API 中的接入方式都相同：在 `container` 参数中指定 `skill_id`、`type` 和可选的 `version`，技能即在代码执行环境中运行。

技能有两个来源：

| 维度 | Anthropic 技能 | 自定义技能 |
| --- | --- | --- |
| **type 取值** | `anthropic` | `custom` |
| **技能 ID** | 短名：`pptx`、`xlsx`、`docx`、`pdf` | 自动生成：`skill_01AbCdEfGhIjKlMnOpQrStUv` |
| **版本格式** | 日期式：`20251013` 或 `latest` | 版本 ID：`skver_01AbCdEfGhIjKlMnOpQrStUv` 或 `latest` |
| **管理** | Anthropic 预置并维护 | 经 [Skills API](https://platform.claude.com/docs/en/api/skills/create) 上传和管理 |
| **可用性** | 对所有用户可用 | 仅限你的工作区 |

两类来源都由[列出技能端点](https://platform.claude.com/docs/en/api/skills/list)返回（可用 `source` 参数过滤）。集成形态与执行环境完全一致，唯一差别是技能从哪来、如何管理。

### 前置条件

使用技能需要：

1. Claude API 的**凭据**（见[认证](https://platform.claude.com/docs/en/manage-claude/authentication)），或提供技能的[云平台](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview#feature-availability)的凭据
2. 请求 `tools` 数组中的**[代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)**

技能依赖代码执行工具，请使用其 [API 支持列表](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool#availability-feature-support)中的模型。

## 在消息中使用技能

### container 参数

技能通过 Messages API 的 `container` 参数指定，每次请求最多包含 20 个技能。

Anthropic 技能与自定义技能的结构完全一致：指定必填的 `type` 与 `skill_id`，可选 `version` 固定到特定版本：

```bash
# cURL
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2026-10-21" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-opus-5-6",
    "max_tokens": 4096,
    "container": {
      "skills": [
        {
          "type": "anthropic",
          "skill_id": "pptx",
          "version": "latest"
        }
      ]
    },
    "messages": [{
      "role": "user",
      "content": "Create a presentation about renewable energy"
    }],
    "tools": [{
      "type": "code_execution_20250825",
      "name": "code_execution"
    }]
  }'
```

```python
# Python
client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=4096,
    container={
        "skills": [{"type": "anthropic", "skill_id": "pptx", "version": "latest"}]
    },
    messages=[
        {"role": "user", "content": "Create a presentation about renewable energy"}
    ],
    tools=[{"type": "code_execution_20250825", "name": "code_execution"}],
)
```

### 下载生成的文件

技能创建文档（Excel、PowerPoint、PDF、Word）时，会在响应中返回 `file_id` 属性。必须使用 Files API 下载这些文件。

**工作方式：**

1. 技能在代码执行期间创建文件
2. 响应在代码执行工具结果块内为每个生成的文件附带一个 `file_id`（见[响应格式](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool#response-format)）
3. 用 Files API 下载实际文件内容
4. 本地保存或按需处理

要为技能提供输入文件，用 Files API [上传文件](https://platform.claude.com/docs/en/build-with-claude/files#uploading-a-file)，并在请求中通过 [container 上传块](https://platform.claude.com/docs/en/build-with-claude/files#container-upload-blocks)引用。

**示例：创建并下载 Excel 文件**

```python
client = anthropic.Anthropic()

# 第 1 步：用技能创建文件
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=4096,
    container={
        "skills": [{"type": "anthropic", "skill_id": "xlsx", "version": "latest"}]
    },
    messages=[
        {
            "role": "user",
            "content": "Create an Excel file with a simple budget spreadsheet",
        }
    ],
    tools=[{"type": "code_execution_20250825", "name": "code_execution"}],
)

# 第 2 步：从响应中提取文件 ID
def extract_file_ids(response):
    file_ids = []
    for item in response.content:
        if item.type == "bash_code_execution_tool_result":
            content_item = item.content
            if content_item.type == "bash_code_execution_result":
                # 每个条目是携带 file_id 的 bash_code_execution_output 块
                for file in content_item.content:
                    file_ids.append(file.file_id)
    return file_ids
```

> **注**：Files API 的更多操作（上传、列举等）见《[Files API](https://platform.claude.com/docs/en/build-with-claude/files)》。

### 多轮对话

响应的 `container` 对象携带容器的 `id` 与 `expires_at` 时间戳（生命周期细节见[容器复用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool#container-reuse)）。通过指定容器 ID 在多条消息间复用同一容器：把第一次响应中的 `container.id` 捕获下来，在下一个请求中以 `"container": {"id": "...", "skills": [...]}` 的形式传入，同时带上对话历史。

### 长时操作

技能可能执行需要多次请求的操作。响应可能包含 `pause_turn` 停止原因，表示 API 暂停了长时运行的技能操作。把响应原样作为后续请求传回，即可[让 Claude 继续执行](https://platform.claude.com/docs/en/agents-and-tools/tool-use/server-tools#the-server-side-loop-and-pause-turn)。

> **注**：回传时务必把响应的容器 ID 一并送回，放在与技能相同的 `container` 对象中。缺少它，请求将在新容器中运行，本轮早先生成的文件会丢失。

### 使用多个技能

单次请求可组合多个技能以应对复杂工作流：在 `container.skills` 数组中列出多个技能条目即可（如同时给 `xlsx` 与自定义分析技能）。

## 管理自定义技能

> ⚠️ **重要（工作区级访问）**
> **自定义技能对整个工作区可见，不按最终用户、对话或会话隔离。**任何能访问某工作区的 API 密钥，都可以读取、使用和删除该工作区上传的每一个自定义技能。每个服务账号、以及组织角色允许 API 访问的每个用户，除了你把他加入的工区外，还能使用默认工区（Default Workspace）。因此，必须保持隔离的技能请放在独立工区，且只用[限定到该工区的密钥](https://platform.claude.com/docs/en/manage-claude/workspaces#api-keys-and-resource-scoping)访问。

如果你在 Skills API 上构建多租户平台，为每个租户创建独立的[工作区（workspace）](https://platform.claude.com/docs/en/manage-claude/workspaces)。工作区是自定义技能的隔离边界，每租户一工作区即可实现硬隔离。每个组织默认最多 1,000 个工作区（见[工作区原理](https://platform.claude.com/docs/en/manage-claude/workspaces#how-workspaces-work)）；需要更多请联系客户团队。

在以下平台上，工作区的访问由云厂商的 IAM 控制：

- **AWS 上的 Claude Platform**：IAM 策略可点名某个工作区以授予或拒绝访问
- **Google Cloud 上的 Claude Models（Anthropic 托管）**：IAM 角色作用于项目中的所有工作区；同一项目内的工作区无法限制谁能读取、使用或管理其资源

在这些平台上依赖工作区做租户隔离前，请阅读《[云平台上的访问控制](https://platform.claude.com/docs/en/manage-claude/workspaces#access-on-cloud-platforms)》。

### 创建技能

技能包（Skill bundle）是一个目录：顶层含带 `name` 与 `description` YAML 头部的 `SKILL.md`，外加任意辅助脚本或资源。编写方法见[技能编写最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)；完整约束见下方「要求」清单。

上传自定义技能即可在工作区内使用。可上传 zip 压缩包或单个文件对象；要上传目录，可用 Python SDK 的 `files_from_dir()`、Rust SDK 的 `Upload::from_dir()` 或 CLI 的 `ant apply`。

文件以你附加时的文件名标识（cURL 示例中的 `;filename=` 后缀、SDK 示例中的文件名参数）。以教程技能为例：用 `zip -r financial_skill.zip financial_skill/` 打包，并替换 zip 上传选项中的 `example_skill.zip` 占位符。

```bash
# CLI：从目录上传
ant skills create --directory financial_skill/

# cURL：上传 zip
curl https://api.anthropic.com/v1/skills \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2026-10-21" \
  -F "skills[]=@example_skill.zip;filename=example_skill.zip" \
  -F 'display_name_example_skill="Example Skill"'
```

```python
# Python SDK
from pathlib import Path
from anthropic.lib import files_from_dir

skill = client.skills.create(
    display_name="Financial Skill",
    files=files_from_dir(Path("financial_skill/")),
)
print(skill.id)
```

技能包内的关键文件示例（`financial_skill/SKILL.md` 与 `financial_skill/analyze.py` 的完整内容见原文）。

**要求：**

- 上传根部（或单一外层文件夹顶部）必须包含 `SKILL.md` 文件
- `display_name` 可选：省略时从 `SKILL.md` 的 `name` 派生；显式指定最长 255 字符，无需在工作区内唯一
- 上传总大小必须小于 30 MB（未压缩）
- YAML 头部要求：
  - `name`：最长 64 字符，仅小写字母/数字/连字符，无 XML 标签，无保留词（`anthropic`、`claude`）
  - `description`：最长 1024 字符，非空，无 XML 标签

完整请求/响应 schema 见 [Create Skill](https://platform.claude.com/docs/en/api/skills/create) API 参考。

### 列出技能

获取工作区可用的全部技能（含 Anthropic 预置技能与你的自定义技能）。用 `source` 参数按类型过滤：

```python
# 全部
skills = client.skills.list()
# 仅官方
anthropic_skills = client.skills.list(source="anthropic")
# 仅自定义
custom_skills = client.skills.list(source="custom")
```

分页与过滤选项见 [List Skills API 参考](https://platform.claude.com/docs/en/api/skills/list)。

### 获取单个技能

```python
skill = client.skills.retrieve(skill_id="skill_01AbCdEfGhIjKlMnOpQrStUv")
```

### 删除技能

删除技能会同时删除它的所有版本。

```python
client.skills.delete(skill_id="skill_01AbCdEfGhIjKlMnOpQrStUv")
```

### 版本管理

技能支持版本化以安全管理更新：

**Anthropic 技能：**

- 版本用日期格式：`20251013`
- 随更新发布新版本
- 指定精确版本以获得稳定性

**自定义技能：**

- 自动生成的版本 ID：`skver_01AbCdEfGhIjKlMnOpQrStUv`
- 用 `"latest"` 始终取最新版本
- 更新技能文件时创建新版本

**新版本是完整快照，不是增量**：每次都要上传技能的全部文件，遗漏的文件不会被继承；新版本 `SKILL.md` 中的 `name` 必须与既有名称一致。以下示例重新上传完整的 `financial_skill/` 包（见「创建技能」）：

```python
new_version = client.skills.versions.create(
    skill_id="skill_01AbCdEfGhIjKlMnOpQrStUv",
    files=files_from_dir(Path("financial_skill/")),
)
print(new_version.id)  # 如 skver_01AbCdEfGhIjKlMnOpQrStUv
```

完整细节见 [Create Skill Version API 参考](https://platform.claude.com/docs/en/api/skills/versions/create)。

## 技能如何被加载

在容器中指定技能后：

1. **元数据发现**：Claude 在系统提示词中收到每个技能的元数据（名称、描述）
2. **文件加载**：技能文件被复制到容器中的 `/skills/{skill-name}/`。目录名是技能的名称（Anthropic 技能为 `pptx` 等；自定义技能为 `SKILL.md` 的 `name`），而不是它的 `skill_01...` ID
3. **自动使用**：当请求相关时，Claude 自动加载并使用技能
4. **组合**：多个技能可组合应对复杂工作流

Claude 只在需要时才加载技能的完整指令。

## 使用场景

技能兼顾组织与个人场景。组织用它们为文档套用品牌格式、按公司模板组织笔记与报告、执行公司专属的分析流程；个人用它做自定义文档模板、专门的数据管道、代码生成与部署规范。

### 示例：财务建模

组合 Excel 技能与自定义 DCF 分析技能。先创建自定义 DCF 分析技能（上传方式同「创建技能」），再与 Excel 技能一同使用创建财务模型——把你创建的技能 ID 作为自定义技能的 `skill_id` 传入：

```python
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=4096,
    container={
        "skills": [
            {"type": "anthropic", "skill_id": "xlsx", "version": "latest"},
            {"type": "custom", "skill_id": "skill_01YourDcfSkillIdHere", "version": "latest"},
        ]
    },
    messages=[
        {"role": "user", "content": "Build a DCF model for Acme Corp in a spreadsheet"}
    ],
    tools=[{"type": "code_execution_20250825", "name": "code_execution"}],
)
```

## 限制与约束

### 请求限制

- **每次请求最多技能数**：20
- **技能上传大小上限**：30 MB（所有文件合计，未压缩）
- **YAML 头部要求**：
  - `name`：最长 64 字符，仅小写字母/数字/连字符，无 XML 标签，无保留词（`anthropic`、`claude`）
  - `description`：最长 1024 字符，非空，无 XML 标签

### 环境约束

技能在代码执行容器中运行，限制如下：

- **无网络访问**：不能发起外部 API 调用
- **不可运行时安装包**：只能使用预装包
- **隔离环境**：除非指定已有容器 ID，否则会创建全新容器

可用包见《[代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)》。

## 最佳实践

### 何时使用多个技能

任务涉及多种文档类型或领域时组合技能：

**好的场景：**

- 数据分析（Excel）+ 演示文稿创建（PowerPoint）
- 报告生成（Word）+ 导出 PDF
- 自定义领域逻辑 + 文档生成

**避免：**

- 挂载用不到的技能（影响性能）

### 版本管理策略

本节的 SDK 标签页展示应放进 Messages 请求的 `container` 值；cURL 与 CLI 标签页展示完整请求。

**生产环境**：固定具体版本，技能更新就永远不会改变已部署的行为。省略 `version` 或设为 `"latest"` 时，请求会使用技能的最新版本——工作区内[任何人](https://platform.claude.com/docs/en/build-with-claude/skills-guide#workspace-scoped-access)上传的新版本都会立即改变生产智能体运行的内容。版本 ID 来自「版本管理」中创建版本的响应，或 [List Skill Versions API](https://platform.claude.com/docs/en/api/skills/versions/list)。ID 始终是字符串，即使在 JSON/YAML 里看起来像数字，也要加引号。

```python
# 生产：固定具体版本
container={
    "skills": [
        {"type": "custom", "skill_id": "skill_01...", "version": "skver_01AbCdEfGhIjKlMnOpQrStUv"}
    ]
}
```

**开发环境**：使用 `latest`，迭代时自动获取最新版本。

```python
# 开发：跟随最新版本
container={
    "skills": [
        {"type": "custom", "skill_id": "skill_01...", "version": "latest"}
    ]
}
```

### 提示词缓存的考量

若使用[提示词缓存](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)，更改容器中的技能列表会打破缓存。技能以固定顺序渲染进系统提示词，相同的列表产生相同的可缓存前缀。为获得最佳缓存效果，请保持技能列表（含顺序）在请求间一致。固定自定义技能版本也有帮助：用 `"latest"` 时，发布新版本若改变了技能描述，会使缓存前缀失效。

### 错误处理

优雅处理技能相关错误。因技能问题失败的请求返回 HTTP 400，JSON 响应体的 `error.message` 字段描述具体问题。

```python
try:
    response = client.messages.create(...)
except anthropic.BadRequestError as e:
    # error.message 描述技能相关问题（如技能不存在、版本无效等）
    print(e.message)
```

## 从 `skills-2025-10-02` 迁移

Skills API 已正式发布，无需 beta header。从 `skills-2025-10-02` 迁移是可选的：继续发送该 header 的请求照常工作并返回 beta 响应形态，现有集成在你改动前不受影响。移除该 header 后，请求切换为本页记录的形态：

|  | 带 `skills-2025-10-02` | 不带该 header |
| --- | --- | --- |
| 技能标签 | `display_title`（最长 64 字符，工作区内唯一） | `display_name`（最长 255 字符，不要求唯一）；省略时从 `SKILL.md` 的 `name` 派生 |
| 最新版本指针 | `latest_version`，epoch 微秒字符串，如 `"1759178010641129"` | `latest_version_id`，版本 ID，如 `"skver_01AbCdEfGhIjKlMnOpQrStUv"`；`GET /v1/skills/{skill_id}/versions/latest` 一次调用即可解析 |
| URL 中的版本标识 | epoch 微秒字符串 | 版本 ID（`skver_...`）。beta 时期捕获的带 `skill_version_` 前缀的 ID 仍可作为输入接受 |
| 版本对象 | 含 `directory`（始终等于技能 `name`） | 无 `directory` 字段 |
| `source` | 字符串，`"custom"` 或 `"anthropic"` | 对象，如 `{"type": "custom"}`；示例目录值为 `"anthropic_example"` |
| 列表响应 | `{ data, has_more, next_page }` | `{ data, next_page }`；`limit` 1–1,000（默认 20） |
| 版本列表排序 | 最旧在前 | 最新在前，默认 `limit` 20。两种形态的分页游标互不通用 |
| 删除技能 | 存在任何版本时返回 400 | 删除技能及其全部版本 |
| 删除技能的唯一版本 | 允许，技能可处于无版本状态 | 返回 400；需先上传替代版本，或删除整个技能 |
| 上传布局 | 文件必须位于顶层目录内，目录名与技能 `name` 一致 | `SKILL.md` 可放在上传根部；存储路径两种方式相同 |
| 响应类型 | `CreateSkillResponse`、`GetSkillResponse` 及每操作一种类型 | `Skill`、`SkillVersion`、`DeletedSkill`、`DeletedSkillVersion` |

迁移步骤：

1. **移除 beta header**：从请求中去掉 `anthropic-beta: skills-2025-10-02`。使用 SDK 时，调用 `client.skills`（csharp/go：`client.Skills`；java/rust：`client.skills()`；php：`$client->skills`）替代 `client.beta.skills`。保留旧调用仅在[不再发送该 header 的 SDK 版本](https://platform.claude.com/docs/en/build-with-claude/skills-guide#sdk-beta-namespace)上可用；更早的版本即使不传 beta 名也会从 `client.beta.skills` 发送该 header
2. **重命名代码中的字段**：`display_title` 改为 `display_name`，`latest_version` 改为 `latest_version_id`；读 `source.type` 而非把 `source` 与字符串比较
3. **使用版本 ID**：凡存过 epoch 微秒版本号的地方，改为存版本的 `id`，或使用 `latest`。Messages 请求中的技能引用接受版本 ID、`latest`，或（对 Anthropic 技能）目录版本
4. **检查删除调用**：`DELETE /v1/skills/{skill_id}` 现在会连同技能删除所有版本。若你依赖 beta 的拒绝行为作为保险，请自行加检查

> ⚠️ 迁移后，通过 `client.skills` 或 `client.beta.skills` 删除技能，一次调用即连同其全部版本一并删除。

beta 时期所有版本都被删掉的技能没有当前版本可返回：`GET /v1/skills/{skill_id}` 返回 400，列表响应中也会略去该技能，直到你上传新版本。你仍可以删除它。

### SDK beta 命名空间

从 Python SDK 1.2.0、TypeScript SDK 0.122.0、Go SDK 1.68.0、Java SDK 2.59.0、PHP SDK 0.45.0、Ruby SDK 1.67.0、C# SDK 12.44.0 起，`client.beta.skills` 不再发送 `skills-2025-10-02`，并返回与 `client.skills` 相同的形态（类型名仍带 beta 前缀：`BetaSkill`、`BetaSkillVersion`（php：`SkillVersion`）、`BetaDeletedSkill`、`BetaDeletedSkillVersion`（php：`DeletedSkillVersion`））。处于 beta 的技能功能仍通过 `betas`（csharp/go：`Betas`；java：`.addBeta()`；rust：`.add_beta()`）传入。beta Messages 类型中，容器技能引用类型由 `BetaSkill` 更名为 `BetaContainerSkill`（字段不变：`type`、`skill_id`、`version`）；`BetaSkill` 现在指代技能资源本身，与非 beta 类型中的 `Skill`、`ContainerSkill` 对应。更早的 SDK 版本按 beta 形态定型；若依赖这些类型，请在迁移前保持使用旧版本。

## 数据保留

Agent Skills 不受 ZDR 协议约束。技能定义与执行数据按 Anthropic 标准数据保留政策留存。

各功能的 ZDR 适用情况见《[API 与数据保留](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)》。

## 审计日志

当你的组织开启[合规 API（Compliance API）](https://platform.claude.com/docs/en/manage-claude/compliance-api)后，其[活动流（Activity Feed）](https://platform.claude.com/docs/en/manage-claude/compliance-activity-feed)会记录技能及技能版本的创建与删除。覆盖来自 Claude Console、[CLI 登录](https://platform.claude.com/docs/en/manage-claude/authentication#sign-in-with-the-cli)或[开发者 API 密钥](https://platform.claude.com/docs/en/manage-claude/api-keys)的变更。合规 API 关闭期间发生的操作不会被记录、无法追回。依赖此审计追踪前请先[配置合规 API](https://platform.claude.com/docs/en/manage-claude/compliance-api-access)。

在以下平台上审计 Skills API 请求，需开启云厂商日志：

- **[AWS 上的 Claude Platform](https://platform.claude.com/docs/en/build-with-claude/claude-platform-on-aws#monitoring-and-logging)**：AWS CloudTrail 数据事件
- **[Google Cloud 上的 Claude Models（Anthropic 托管）](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/anthropic-managed#monitoring-and-logging)**：Cloud Audit Logs 的数据访问日志。这些日志可能遗漏 Claude Console 中的操作——那些请开启合规 API 并使用其活动流

## 延伸阅读

- [API 参考](https://platform.claude.com/docs/en/api/skills/create)——含全部端点的完整 API 参考
- [技能编写最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- [代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)——在沙箱容器中运行 Python 与 Bash，分析数据、生成文件、迭代方案

> 译注：原文各代码节另有 cURL、CLI、TypeScript、C#、Go、Java、PHP、Ruby、Rust 等多语言等价示例（逻辑与 Python 版一致），以及 `financial_skill/SKILL.md`、`financial_skill/analyze.py` 完整文件内容，此处从略；完整内容见[原文](https://platform.claude.com/docs/en/build-with-claude/skills-guide)。