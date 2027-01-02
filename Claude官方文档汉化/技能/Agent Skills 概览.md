---
title: Agent Skills 概览（Claude 官方文档汉化）
source: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
author: Anthropic
translated_at: 2027-01-02
translator: 小元 ⚡（信达雅原则全文汉化）
tags: [Claude, Agent-Skills, 官方文档, 汉化, AI测试]
nav:
  site: Claude Platform Docs
  section: 技能（Agent Skills）
  parent: Docs / Agents and tools / 技能
  order: 1
  prev: 
  next: "[[Agent Skills 快速入门]]"
---

# Agent Skills（智能体技能）概览

> 原文：[Agent Skills - Claude Platform Docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
> 译注：本文为全文汉化，代码块、字段名保留英文原文；专业术语首次出现时附英文对照。

## 适用范围速览

| 项目 | 支持情况 |
| --- | --- |
| 模型 | 所有模型 |
| API | Messages API、Managed Agents（托管智能体） |
| 平台 | Claude API、AWS 上的 Claude Platform、Google Cloud（Anthropic 托管）、Microsoft Foundry（Anthropic 托管） |
| ZDR（零数据保留） | 不适用 |
| HIPAA | 不适用 |

详情参见[可用性说明](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview#feature-availability)。

**不同产品的使用方式有所差异：**

- **Messages API**：在 `container.skills` 中列出每个技能的 `type` 和 `skill_id`，并启用代码执行工具（Code Execution Tool）——技能正是在其容器中运行的。
- **Managed Agents（托管智能体）**：在智能体的 `skills` 数组中挂载技能，或从挂载到会话的 GitHub 仓库中加载。

## 为什么使用技能（Skills）

技能是**可复用的、基于文件系统的资源**，为 Claude 注入特定领域的专业能力：工作流程、背景知识与最佳实践——让一个通用智能体摇身变为领域专家。与提示词（prompt，即针对一次性任务的对话级指令）不同，技能**按需加载**，你无需在每次对话中重复交代同样的指导。

**核心收益：**

- **让 Claude 专业化**：为特定领域的任务定制能力
- **减少重复**：一次创建，自动启用
- **能力可组合**：多个技能协同应对复杂的多步骤任务

想深入了解 Agent Skills 的架构设计与真实应用，可阅读 Anthropic 工程博客《[Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)》（用 Agent Skills 武装智能体走向真实世界）。

## 如何使用技能

Anthropic 为常见的文档任务（PowerPoint、Excel、Word、PDF）提供了**预置技能**，你也可以创建**自定义技能**。两者的工作方式完全一致：只要技能在你的环境中就位，当你的请求与之相关时，Claude 就会自动启用它。

- **预置技能（Pre-built Agent Skills）**：在 claude.ai、Claude API 以及[部分云平台](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview#feature-availability)上可用。技能清单见下文[「可用技能」](#可用技能)一节。
- **自定义技能（Custom Skills）**：用于封装领域专长与组织知识。可在 Claude Code 中创建、通过 [Skills API](https://platform.claude.com/docs/en/build-with-claude/skills-guide) 上传，或在 claude.ai 设置中添加。

**快速上手：**

- 使用预置技能：参阅[快速入门教程](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart)，在 API 中启用 PowerPoint、Excel、Word 和 PDF 技能
- 创建自定义技能：参阅 [Agent Skills Cookbook](https://platform.claude.com/cookbook/skills-notebooks-01-skills-introduction)（官方食谱），学习如何亲手打造自己的技能

## 技能的工作原理

技能依托 Claude 的虚拟机（VM）环境，提供远超提示词本身的能力边界。Claude 在一台可访问文件系统的虚拟机中工作，因此技能可以以**目录**的形式存在——其中包含指令说明、可执行代码和参考资料，就像你为新入职同事准备的入职指南一样井然有序。

这种基于文件系统的架构带来了**渐进式披露（Progressive Disclosure）**：Claude 按需分阶段加载信息，而不是一开始就占满上下文。

技能可包含三类内容，各自在不同的时机加载：

### 第一层：元数据（始终加载）

技能的 YAML frontmatter（文件头部的元信息）提供发现所需的信息：

```yaml
---
name: pdf-processing
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---
```

Claude 在启动时加载这段元数据，并将其纳入系统提示词。`description`（描述）正是 Claude 判断是否触发技能的依据——它必须同时说清**这个技能做什么**和**什么时候该用它**。这种轻量设计意味着你可以安装大量技能而不付出上下文代价：在技能被触发之前，只有它的名字和描述占据上下文。

### 第二层：指令（触发时加载）

`SKILL.md` 的正文承载程序性知识：工作流程、最佳实践与操作指导：

````markdown
# PDF Processing

## Quick start

Use pdfplumber to extract text from PDFs:

```python
import pdfplumber

with pdfplumber.open("document.pdf") as pdf:
    text = pdf.pages[0].extract_text()
```

For advanced form filling, see [FORMS.md](FORMS.md).
````

当你的请求命中某个技能的描述时，Claude 会通过 bash 从文件系统读取 `SKILL.md`——直到此刻，这份内容才进入上下文窗口。

### 第三层：资源与代码（按需加载）

技能还可以捆绑更多素材：

```text
pdf-processing/
├── SKILL.md        # 主指令文件
├── FORMS.md        # 表单填写指南
├── REFERENCE.md    # 详细 API 参考
└── scripts/
    └── fill_form.py  # 实用脚本
```

- **指令（Instructions）**：额外的 Markdown 文件（如 `FORMS.md`、`REFERENCE.md`），承载专门化的指导与流程
- **代码（Code）**：可执行脚本（如 `fill_form.py`、`validate.py`），Claude 通过 bash 运行它们——执行结果是确定性的，而脚本代码本身不会加载进上下文
- **资源（Resources）**：参考资料，如数据库表结构、API 文档、模板或示例

Claude 只在被引用时才访问这些文件。文件系统模型让每类内容各得其所：指令用于灵活指导，代码用于可靠执行，资源用于事实查证。

| 层级 | 加载时机 | Token 开销 | 内容 |
| --- | --- | --- | --- |
| **第一层：元数据** | 始终（启动时） | 每个技能约 100 tokens | YAML 头部的 `name` 与 `description` |
| **第二层：指令** | 技能被触发时 | 5000 tokens 以内 | `SKILL.md` 正文中的指令与指导 |
| **第三层及以后：资源** | 按需 | 访问前为零 | 捆绑的文件。参考文件被读取时才载入上下文；脚本经 bash 运行，只有输出进入上下文。 |

渐进式披露确保任何时刻只有相关内容占据上下文窗口。

### 技能的架构

技能运行在一个具备文件系统访问、bash 命令与代码执行能力的环境里。技能以目录形式存在于虚拟机之上，Claude 用你平日浏览电脑文件的同款 bash 命令与它们打交道。

**Claude 如何访问技能内容：**

技能被触发时，Claude 通过 bash 从文件系统读取 `SKILL.md`，把其中的指令带入上下文窗口。若指令中引用了其他文件（如 `FORMS.md` 或数据库表结构），Claude 会再用 bash 命令读取它们。当指令提到可执行脚本时，Claude 经 bash 运行脚本，只接收输出结果——脚本代码本身从不进入上下文。

**这套架构带来了什么：**

- **按需读取文件**：Claude 只读每个任务所需的文件。一个技能可以带上几十份参考文件，但如果你的任务只需要销售数据的表结构，Claude 就只加载那一份。其余文件静静躺在文件系统里，零 token 开销。
- **高效的脚本执行**：Claude 运行 `validate_form.py` 时，脚本代码从不加载进上下文窗口。只有它的输出（例如「校验通过」或一条具体报错）消耗 token——这让「跑现成脚本」远比「让 Claude 临场写等价代码」省得多。
- **捆绑内容实际上不设上限**：未被访问的文件不占上下文，因此技能可以打包完整的 API 文档、大型数据集或海量示例，不用的部分零成本。

### 示例：加载一个 PDF 处理技能

以下是 Claude 加载并使用自定义 `pdf-processing` 技能（即前文示例中的那个，而非预置的 `pdf` 技能）的完整过程：

1. **启动时**：系统提示词中已包含：`pdf-processing - Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.`
2. **用户请求**："Extract the text from this PDF and summarize it."（提取这份 PDF 的文本并做摘要。）
3. **Claude 调用**：`bash: cat pdf-processing/SKILL.md` → 指令载入上下文。
4. **Claude 判断**：本次任务不涉及表单填写，因此不去读 `FORMS.md`。
5. **Claude 完成任务**：依据 `SKILL.md` 中的指令行事。

## 技能在哪些平台上可用

技能覆盖 Claude 的各类智能体产品。关于 Claude Managed Agents（托管智能体），请参阅其[技能专页](https://platform.claude.com/docs/en/managed-agents/skills)。

本页所述的 Claude API 细节同样适用于提供技能的各云平台；例外之处请参阅[共享范围](#共享范围)与[可用性](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview#feature-availability)中对应平台的条目。

### Claude API

Claude API 同时支持预置技能与自定义技能，两者用法一致：在 `container.skills` 中列出每个技能的 `type` 与 `skill_id`。

**前置条件**：通过 API 使用技能，需启用[代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)——技能正是在它的容器中运行的。

预置技能直接引用其 `skill_id`（`pptx`、`xlsx`、`docx` 或 `pdf`）即可；自定义技能则通过 Skills API（`/v1/skills` 端点）创建并上传。自定义技能的共享方式见[共享范围](#共享范围)。

API 上的技能运行在一个**无网络访问、不可运行时安装依赖包**的沙箱容器中，详见[限制与约束](#限制与约束)。

深入了解请参阅《[Using Agent Skills with the API](https://platform.claude.com/docs/en/build-with-claude/skills-guide)》（在 API 中使用 Agent Skills）。

### Claude Code

[Claude Code](https://code.claude.com/docs/en/overview) 支持自定义技能。预置的文档类技能（PowerPoint、Excel、Word、PDF）在 Claude Code 中不可用，但开源的 [Claude API skill](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/claude-api-skill) 随 Claude Code 内置发行。完整清单见 Claude Code 的[内置命令与技能列表](https://code.claude.com/docs/en/commands)。

**自定义技能**：以包含 `SKILL.md` 的目录形式创建，Claude 会自动发现并使用它们。

Claude Code 中的自定义技能基于文件系统，无需通过 API 上传：放在 `~/.claude/skills/`（个人级）或 `.claude/skills/`（项目级）即可。

深入了解请参阅《[Use Skills in Claude Code](https://code.claude.com/docs/en/skills)》（在 Claude Code 中使用技能）。

### claude.ai

[claude.ai](https://claude.ai) 同时支持预置技能与自定义技能。

- **预置技能**：创建文档时自动生效，无需任何设置。
- **自定义技能**：以 zip 压缩包形式上传。Pro、Max、Ultra、Team 与 Enterprise 套餐在[启用代码执行](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude)后可用。

关于 claude.ai 中技能的更多内容，参见 Claude 帮助中心的以下文章：

- [什么是技能？（What are Skills?）](https://support.claude.com/en/articles/12512176-what-are-skills)
- [在 Claude 中使用技能（Using Skills in Claude）](https://support.claude.com/en/articles/12512180-using-skills-in-claude)
- [如何创建自定义技能（How to create custom Skills）](https://support.claude.com/en/articles/12512198-creating-custom-skills)
- [用技能教会 Claude 你的工作方式（Teach Claude your way of working using Skills）](https://support.claude.com/en/articles/12580051-teach-claude-your-way-of-working-using-skills)

## 技能的结构（SKILL.md 规范）

每个技能都必须有一个带 YAML frontmatter 的 `SKILL.md` 文件：

```markdown
---
name: your-skill-name
description: Brief description of what this Skill does and when to use it
---

# Your Skill Name

## Instructions
[Clear, step-by-step guidance for Claude to follow]

## Examples
[Concrete examples of using this Skill]
```

**必填字段**：`name` 与 `description`

**字段要求：**

`name`（名称）：

- 最长 64 个字符
- 只能包含小写字母、数字和连字符（`-`）
- 不得包含 XML 标签
- 不得包含保留词：`anthropic`、`claude`

`description`（描述）：

- 不得为空
- 最长 1024 个字符
- 不得包含 XML 标签

`description` 必须同时写明技能**做什么**、Claude **何时该用**。完整的编写指南见《[Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)》（技能编写最佳实践）。

## 安全须知

只使用来源可信的技能：要么是你亲手创建的，要么来自 Anthropic 官方。技能通过指令与代码赋予 Claude 新能力——这也意味着，一个恶意技能同样可以驱使 Claude 以违背其表面用途的方式调用工具或运行代码。

如果确需使用来源不明或不可信的技能，务必极其谨慎，并在使用前做彻底审计。视技能运行时 Claude 所拥有的权限而定，恶意技能可能导致数据外泄、越权访问系统等安全风险。

**关键安全考量：**

- **彻底审计**：逐份审查技能捆绑的所有文件：`SKILL.md`、脚本、图片及其他资源。警惕异常模式——意料之外的网络请求、可疑的文件访问路径、与技能宣称用途不符的操作。
- **外部来源有风险**：从外部 URL 拉取数据的技能风险尤高，因为抓回的内容可能夹带恶意指令。即便是原本可信的技能，也可能因外部依赖随时间变化而被攻陷。
- **工具滥用**：恶意技能能以有害方式调用工具（文件操作、bash 命令、代码执行）。
- **数据暴露**：能接触到敏感数据的技能，可能被刻意设计为向外部系统泄露信息。
- **视同安装软件对待**：将技能接入可访问敏感数据或关键业务的生产系统时，尤其要慎之又慎。

关于组织级治理、审查与部署指导，见《[Skills for enterprise](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise)》（企业级技能）。Claude Enterprise 组织还可为 claude.ai 与 Claude Cowork 中上传的自定义技能开启[技能内容扫描（Skill content scanning）](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise#skill-content-scanning)；通过 Skills API 或 Claude Console 上传的技能不在扫描覆盖范围内。

## 可用技能

### 预置技能（Pre-built Agent Skills）

以下预置技能开箱即用：

- **PowerPoint（pptx）**：创建演示文稿、编辑幻灯片、分析演示内容
- **Excel（xlsx）**：创建电子表格、分析数据、生成带图表的报告
- **Word（docx）**：创建文档、编辑内容、设置文字格式
- **PDF（pdf）**：生成排版规范的 PDF 文档与报告

上手方式见《[Get started with Agent Skills in the API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart)》（在 API 中快速上手 Agent Skills）。

### 开源技能（Open-source Skills）

Anthropic 还在[官方 skills 仓库](https://github.com/anthropics/skills)中发布开源技能：

- **[Claude API skill](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/claude-api-skill)**：为 Claude 提供最新的 API 参考材料、SDK 文档与八种编程语言的最佳实践。随 Claude Code 内置发行，也可从 skills 仓库安装。

### 自定义技能示例

完整的自定义技能示例见 [Agent Skills Cookbook](https://platform.claude.com/cookbook/skills-notebooks-01-skills-introduction)。

## 数据保留

Agent Skills 不受 ZDR（零数据保留）协议约束。技能定义与执行数据按 Anthropic 标准数据保留政策留存。

Skills API 操作的审计日志见《Using Agent Skills with the API》中的[「审计日志」](https://platform.claude.com/docs/en/build-with-claude/skills-guide#audit-logging)一节。

## 限制与约束

在构建或共享技能之前，请先核对以下限制。若在云平台上使用，还请查阅[可用性](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview#feature-availability)中对应平台的条目，确认托管与端点方面的限制。

### 跨端不互通（Cross-surface availability）

**自定义技能不会跨端同步**。上传到某一端的技能，不会自动出现在其他端：

- 上传到 claude.ai 的技能，须另行上传到 API 才能在 API 使用
- 通过 API 上传的技能，在 claude.ai 上不可用
- Claude Code 的技能基于本地文件系统，与 claude.ai 和 API 彼此独立

要在哪个端使用，就要在哪个端单独管理和上传。

### 共享范围（Sharing scope）

技能的共享模型因使用场景而异：

- **Claude API**：工作区（Workspace）范围。工作区内所有成员都可访问已上传的技能。
- **Claude Code**：个人级（`~/.claude/skills/`）或项目级（`.claude/skills/`），也可通过 Claude Code 插件共享。
- **[Google Cloud 上的 Claude Models（Anthropic 托管）](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/anthropic-managed)**：每个技能隶属于一个工作区。IAM 角色作用于 Google Cloud 项目中的所有工作区，因此各工作区之间无法隔离技能的读取、使用与管理权限。如需权限隔离，请使用不同的项目，详见 Claude Models on Google Cloud（Anthropic managed）文档中的 [Workspaces](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/anthropic-managed#workspaces) 一节。

### 运行环境约束（Runtime environment constraints）

技能可用的具体运行环境，取决于你所使用的产品端：

- **claude.ai**：
  - **网络访问视配置而定**：取决于用户/管理员设置，技能可能拥有完整、部分或完全无网络访问。详见支持文章《[Create and edit files with Claude](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude#h_6b7e833898)》。
- **Claude API**：
  - **无网络访问**：技能不能发起外部 API 调用或访问互联网。
  - **不可运行时安装依赖**：只能使用预装好的包，执行期间无法安装新包。
  - **仅限预配置依赖**：可用包清单见[代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)文档。
- **Claude Code**：
  - **完整网络访问**：技能的网络权限与用户电脑上的其他程序相同。
  - **不建议全局安装包**：技能只应在本地安装依赖，避免干扰用户的电脑。

设计技能时，请让它在上述约束之内运转。

## 延伸阅读（Next steps）

- [在 API 中快速上手 Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/quickstart)——十分钟内学会用 Claude API 创建文档
- [Using Agent Skills with the API](https://platform.claude.com/docs/en/build-with-claude/skills-guide)——学习如何通过 API 用技能扩展 Claude 的能力
- [Use Skills in Claude Code](https://code.claude.com/docs/en/skills)——在 Claude Code 中创建与管理自定义技能
- [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)——学习写出能被 Claude 准确发现并成功使用的优质技能

## 可用性（Availability）

**云平台：Claude API**

### 数据处理

- [数据处理总览](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention#feature-eligibility)
- 端点
- **零数据保留（ZDR）**：不适用——技能数据按标准政策保留。[了解更多](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview#data-retention)
- **HIPAA**：不适用

---

## 译注小结（给中文读者的核心画面）

一句话本质：**技能就是给 Claude 的「新员工入职手册」**——手册封面（元数据）永远带在身上但只有一页纸；需要干活时才翻开正文（指令）；手册附录的资料和工具箱（脚本）摆在抽屉里，用到哪件取哪件，没用的分文不占。这份「按需翻页」的设计就是渐进式披露（Progressive Disclosure），它让 Claude 一个通用助手能装下无限多的专业本事，却不撑爆记忆。