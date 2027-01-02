---
title: MCP 连接器 / 远程 MCP 服务器（Claude 官方文档汉化）
source: https://platform.claude.com/docs/en/agents-and-tools/mcp-connector
author: Anthropic
translated_at: 2027-01-02
translator: 小元 ⚡（信达雅原则全文汉化）
tags: [Claude, MCP, 远程MCP服务器, 官方文档, 汉化]
nav:
  site: Claude Platform Docs
  section: MCP
  parent: Docs / Agents and tools / MCP
  order: 1
  prev: 
  next: 
---

# MCP 连接器（MCP connector）

> 原文：[MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)
>
> 无需自建 MCP 客户端，直接从 Messages API 连接远程 MCP 服务器。

| 项目 | 支持情况 |
| --- | --- |
| 状态 | Beta |
| 模型 | 所有模型 |
| API | Messages API、Managed Agents |
| 平台 | Claude API、AWS 上的 Claude Platform、Google Cloud（Anthropic 托管）、Microsoft Foundry |
| Header | [视平台而定](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector#feature-availability) |
| ZDR | 不适用 |
| HIPAA | 不适用 |

**不同产品用法有别：**

- **Messages API**：每次请求传入 `mcp_servers`，并在 `tools` 中传入配套的 `mcp_toolset`。
- **Managed Agents（托管智能体）**：在智能体上声明 MCP 服务器。每个会话通过引用保险库（vault）提供凭据，密钥不会出现在智能体定义里。

Claude 的模型上下文协议（MCP）连接器功能，让你无需单独的 MCP 客户端，即可从 Messages API 直接连接远程 MCP 服务器。

该功能的旧版本（`mcp-client-2025-04-04`）已弃用，见[「弃用版本」](#弃用版本-mcp-client-2025-04-04)。

## 核心特性

- **直接的 API 集成**：无需实现 MCP 客户端即可连接 MCP 服务器
- **工具调用支持**：经 Messages API 访问 MCP 工具
- **灵活的工具配置**：启用全部工具、按白名单放行、或按黑名单禁用
- **按工具配置**：为单个工具配置自定义设置
- **OAuth 认证**：支持需要认证的服务器使用 OAuth Bearer 令牌
- **多服务器**：单次请求连接多个 MCP 服务器
- **图像**：[从 MCP 工具获取图像](#从-mcp-工具获取图像beta)，如图表与截图

## Claude 何时使用 MCP 工具

MCP 服务器连接后，当用户请求映射到某个工具所描述的能力时，Claude 就会调用它——可以是显式的（「在 Jira 里搜开放 bug」），也可以是隐式的（挂了 Jira 服务器后问「什么在阻碍发版？」）。

对连接服务的**通识性问题**，Claude **不会**调用 MCP 工具：挂着 Notion 服务器问「Notion 数据库是怎么回事？」会得到直接回答；问「我的 Projects 数据库里有什么？」才触发工具。

你可以通过系统提示词调节 Claude 调用 MCP 工具的积极程度。通用指导与示例措辞见《[When Claude uses tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview#when-claude-uses-tools)》。

## 限制

- [MCP 规范](https://modelcontextprotocol.io/introduction#explore-mcp)的完整功能集中，当前仅支持[工具调用](https://modelcontextprotocol.io/docs/concepts/tools)
- 服务器必须通过 HTTP 公开（支持 Streamable HTTP 与 SSE 两种传输）；本地 STDIO 服务器无法直接连接

## 在 Messages API 中使用 MCP 连接器

MCP 连接器由两个组件构成：

1. **MCP 服务器定义**（`mcp_servers` 数组）：定义连接细节（URL、认证）
2. **MCP 工具集**（`tools` 数组）：配置启用哪些工具、如何配置

### 基础示例

以默认配置启用某 MCP 服务器的全部工具：

```python
client = anthropic.Anthropic()

response = client.beta.messages.create(
    model="claude-opus-5-6",
    max_tokens=1000,
    messages=[{"role": "user", "content": "What tools do you have available?"}],
    mcp_servers=[
        {
            "type": "url",
            "url": "https://example-server.modelcontextprotocol.io/sse",
            "name": "example-mcp",
            "authorization_token": "YOUR_TOKEN",
        }
    ],
    tools=[{"type": "mcp_toolset", "mcp_server_name": "example-mcp"}],
    betas=["mcp-client-2025-11-20"],
)

print(response)
```

## MCP 服务器配置

`mcp_servers` 数组中的每个服务器定义连接细节：

```json
{
  "type": "url",
  "url": "https://example-server.modelcontextprotocol.io/sse",
  "name": "example-mcp",
  "authorization_token": "YOUR_TOKEN"
}
```

### 字段说明

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `type` | string | 是 | 目前仅支持 `url` |
| `url` | string | 是 | MCP 服务器的 URL，必须以 `https://` 开头 |
| `name` | string | 是 | 该 MCP 服务器的唯一标识。必须且只能被 `tools` 数组中的一个 [MCP 工具集](#mcp-工具集配置)引用。见[「校验规则」](#校验规则) |
| `authorization_token` | string | 否 | MCP 服务器需要的 OAuth 授权令牌。获取方式见[「认证」](#认证) |

## MCP 工具集配置

MCPToolset 位于 `tools` 数组中，配置启用服务器上的哪些工具、如何配置。

### 基本结构

```json
{
  "type": "mcp_toolset",
  "mcp_server_name": "example-mcp",
  "default_config": {
    "enabled": true,
    "defer_loading": false
  },
  "configs": {
    "specific_tool_name": {
      "enabled": true,
      "defer_loading": true
    }
  }
}
```

### 字段说明

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `type` | string | 是 | 必须为 `mcp_toolset` |
| `mcp_server_name` | string | 是 | 必须与 `mcp_servers` 数组中定义的服务器名匹配 |
| `default_config` | object | 否 | 应用于本集合中所有工具的默认配置；`configs` 中的单个工具配置可覆盖 |
| `configs` | object | 否 | 按工具的配置覆盖。键为工具名，值为配置对象 |
| `cache_control` | object | 否 | 本工具集的[提示词缓存](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)断点配置 |
| `tools` | array | 否 | 服务器工具列表的固定副本。格式与所需 beta header 见[「固定服务器的工具列表」](#固定-mcp-服务器的工具列表beta) |

### 工具配置选项

每个工具（无论配置在 `default_config` 还是 `configs`）支持以下字段：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | boolean | `true` | 是否启用该工具 |
| `defer_loading` | boolean | `false` | 为 true 时，工具描述不随初始请求发给模型。配合[工具搜索工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)使用 |

Anthropic 官方工具的完整目录及 `defer_loading` 等可选属性，见[工具参考](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)。跨大型工具集搜索，见[工具搜索工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)。

### 配置合并

配置值按以下优先级合并（从高到低）：

1. `configs` 中针对具体工具的设置
2. 集合级 `default_config`
3. 系统默认值

示例：

```json
{
  "type": "mcp_toolset",
  "mcp_server_name": "google-calendar-mcp",
  "default_config": {
    "defer_loading": true
  },
  "configs": {
    "search_events": {
      "enabled": false
    }
  }
}
```

结果：

- `search_events`：`enabled: false`（来自 `configs`）、`defer_loading: true`（来自 `default_config`）
- 其余所有工具：`enabled: true`（系统默认）、`defer_loading: true`（来自 `default_config`）

## 常见配置模式

### 全部启用（默认配置）

```json
{
  "type": "mcp_toolset",
  "mcp_server_name": "google-calendar-mcp"
}
```

### 白名单：只启用特定工具

默认 `enabled: false`，再显式放行特定工具：

```json
{
  "type": "mcp_toolset",
  "mcp_server_name": "google-calendar-mcp",
  "default_config": {
    "enabled": false
  },
  "configs": {
    "search_events": { "enabled": true },
    "create_event": { "enabled": true }
  }
}
```

### 黑名单：禁用特定工具

默认全部启用，再显式禁用不需要的工具。构建只读助手、或希望状态变更前有人工确认时，推荐对写入类/破坏性工具使用黑名单：

```json
{
  "type": "mcp_toolset",
  "mcp_server_name": "google-calendar-mcp",
  "configs": {
    "delete_all_events": { "enabled": false },
    "share_calendar_publicly": { "enabled": false }
  }
}
```

### 混合：白名单 + 按工具配置

白名单与逐工具自定义配置可组合使用：

```json
{
  "type": "mcp_toolset",
  "mcp_server_name": "google-calendar-mcp",
  "default_config": {
    "enabled": false,
    "defer_loading": true
  },
  "configs": {
    "search_events": { "enabled": true, "defer_loading": false },
    "list_events": { "enabled": true }
  }
}
```

此例中：

- `search_events`：启用，`defer_loading: false`
- `list_events`：启用，`defer_loading: true`（继承自 `default_config`）
- 其余工具全部禁用

## 校验规则

API 强制执行以下校验：

- **服务器必须存在**：MCPToolset 中的 `mcp_server_name` 必须匹配 `mcp_servers` 数组中定义的服务器
- **每个服务器一个工具集**：`mcp_servers` 中定义的每个 MCP 服务器，必须且只能被一个 MCPToolset 引用
- **允许未知工具名**：`configs` 中可以出现 MCP 服务器上尚不存在的工具名——服务器的工具是会变的

在 Claude Opus 5.6 与 Claude Sonnet 5.6 上，API 还会检查服务器名（包括你回传的 `mcp_tool_use` 块中的名字）。名称为空、过长或含不受支持字符（如 `localhost:8080` 里的冒号）会被拒绝，返回 400 与错误码 `mcp_server_name_invalid`，消息中给出限制。

避免方式：用 ASCII 字母、数字、连字符、下划线组成的短名，如 `example-mcp`。要在进行中的对话里重命名服务器，请参照 [Claude Opus 5.6 迁移指南](https://platform.claude.com/docs/en/models/opus-5-6/migration-guide#mcp-server-names)或 [Claude Sonnet 5.6 迁移指南](https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide#mcp-server-names)。

## 响应内容类型

Claude 使用 MCP 工具时，响应包含以下内容块类型：

### MCP 工具使用块

```json
{
  "type": "mcp_tool_use",
  "id": "mcptoolu_014Q35RayjACSWkSj4X2yov1",
  "name": "echo",
  "server_name": "example-mcp",
  "input": { "param1": "value1", "param2": "value2" }
}
```

### MCP 工具结果块

```json
{
  "type": "mcp_tool_result",
  "tool_use_id": "mcptoolu_014Q35RayjACSWkSj4X2yov1",
  "is_error": false,
  "content": [
    {
      "type": "text",
      "text": "Hello"
    }
  ]
}
```

块的 `content` 包含 `text` 块；当你[从 MCP 工具获取图像](#从-mcp-工具获取图像beta)时，还包含 `image` 块。

## 选择 MCP beta header

测试版功能需用 [beta header](https://platform.claude.com/docs/en/api/beta-headers) 开启：在请求的 `anthropic-beta` HTTP 头中携带 beta 名称。一次请求启用多个 beta 功能时，用逗号分隔名称。

MCP 连接器的 beta header 以 `mcp-client` 开头，各自开启不同版本。选择一个[你的平台接受的](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector#feature-availability) MCP beta header，并与其他功能的 beta header 一并发送：

| Beta header | [固定工具列表](#固定-mcp-服务器的工具列表beta) | [工具返回图像](#从-mcp-工具获取图像beta) |
| --- | --- | --- |
| `mcp-client-2026-11-21` | 支持 | 支持（[API 忽略的图像](#api-忽略图像的情形)除外） |
| `mcp-client-2026-09-15` | 支持 | 不支持 |
| `mcp-client-2025-11-20` | 不支持 | 不支持 |

`mcp-client-2026-11-21` 与另一个 `mcp-client` header 同用会返回 400 错误。

## 固定 MCP 服务器的工具列表（beta）

MCP 服务器随时可能变更其工具。使用 `mcp-client-2026-09-15` 或 `mcp-client-2026-11-21` beta header 时，API 会记录每个服务器返回的工具列表，你可以把这份列表「钉住」——服务器的工具变更就不会在对话中途改变 Claude 收到的内容。若未固定而列表发生变化，下一个请求可能无法通过[思维块前缀检查](https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/prefix-checks)而返回 400。

只发送一个[你的平台接受的 MCP beta header](#选择-mcp-beta-header)。

API 在生成响应期间向 MCP 服务器查询工具时，响应会以该服务器的 `mcp_tool_listing` 块开头（每查询一个服务器就有一个块）：

```json
{
  "type": "mcp_tool_listing",
  "mcp_server_name": "example-mcp",
  "tools": [
    {
      "name": "echo",
      "description": "Returns the text it receives.",
      "input_schema": {
        "type": "object",
        "properties": { "text": { "type": "string" } },
        "required": ["text"]
      }
    }
  ]
}
```

读取响应时，请检查每个块的 `type`，不要默认读 `content[0]`。

要继续对话，把助手消息原样回传并保持同一 beta header。API 随后使用已记录的列表，不再询问服务器。

要自行固定列表，把某个块的 `tools` 复制到该服务器 MCPToolset 的 `tools` 字段。API 便不再向服务器查询，工具集的工具就是这些条目，并应用 `default_config` 与 `configs`：

```json
{
  "type": "mcp_toolset",
  "mcp_server_name": "example-mcp",
  "tools": [
    {
      "name": "echo",
      "description": "Returns the text it receives.",
      "input_schema": {
        "type": "object",
        "properties": { "text": { "type": "string" } },
        "required": ["text"]
      }
    }
  ]
}
```

`tools` 中每个条目包含服务器所列的工具 `name`（不含服务器名前缀）、`description` 与 `input_schema`。

下例先发送未固定的工具集请求，再把返回的列表复制进工具集的 `tools` 字段重发。第二次响应不再有 `mcp_tool_listing` 块，因为 API 不再询问服务器：

```python
from anthropic.types.beta import (
    BetaMessageParam,
    BetaRequestMCPServerURLDefinitionParam,
)

client = anthropic.Anthropic()

mcp_servers: list[BetaRequestMCPServerURLDefinitionParam] = [
    {
        "type": "url",
        "url": "https://example-server.modelcontextprotocol.io/sse",
        "name": "example-mcp",
        "authorization_token": "YOUR_TOKEN",
    },
]
messages: list[BetaMessageParam] = [
    {"role": "user", "content": "What tools do you have available?"},
]

# 第一次请求：工具集未固定，API 询问服务器其工具，
# 响应以 mcp_tool_listing 块开头。
first = client.beta.messages.create(
    model="claude-opus-5-6",
    max_tokens=1024,
    betas=["mcp-client-2026-09-15"],
    mcp_servers=mcp_servers,
    tools=[{"type": "mcp_toolset", "mcp_server_name": "example-mcp"}],
    messages=messages,
)

listing = next(block for block in first.content if block.type == "mcp_tool_listing")
print([tool.name for tool in listing.tools])

# 固定列表：把块中的工具复制进工具集。API 使用这些条目，不再询问服务器。
second = client.beta.messages.create(
    model="claude-opus-5-6",
    max_tokens=1024,
    betas=["mcp-client-2026-09-15"],
    mcp_servers=mcp_servers,
    tools=[
        {
            "type": "mcp_toolset",
            "mcp_server_name": "example-mcp",
            "tools": [
                {
                    "name": tool.name,
                    "description": tool.description,
                    "input_schema": tool.input_schema,
                }
                for tool in listing.tools
            ],
        },
    ],
    messages=messages,
)

# 固定后，响应中没有 mcp_tool_listing 块。
print([block.type for block in second.content])
```

若同时使用 `inline-tools-2026-09-15` beta header，还可以在对话中途添加 MCP 服务器，见《[Add an MCP server mid-conversation](https://platform.claude.com/docs/en/build-with-claude/mid-conversation-system-messages#add-an-mcp-server-mid-conversation-beta)》。

## 从 MCP 工具获取图像（beta）

部分 MCP 工具会返回图像，如图表或截图。要接收它们，以 `mcp-client-2026-11-21` 作为你唯一的 [MCP beta header](#选择-mcp-beta-header)。Claude 会收到每张图像，响应中也包含它——除非[API 将其略去](#api-忽略图像的情形)。

来自 MCP 服务器的图像会在你的代码检查之前就抵达 Claude，其中可能含有试图操纵 Claude 的文本。只连接你信任的服务器，并参阅《[间接提示注入](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks#indirect-prompt-injection)》。

此示例请求一张图表。请把 URL 和令牌替换为可绘图的 MCP 服务器：

```python
client = anthropic.Anthropic()

response = client.beta.messages.create(
    model="claude-opus-5-6",
    max_tokens=4096,
    messages=[{"role": "user", "content": "Chart our revenue by quarter."}],
    mcp_servers=[
        {
            "type": "url",
            "url": "https://example-server.modelcontextprotocol.io/sse",
            "name": "example-mcp",
            "authorization_token": "YOUR_TOKEN",
        }
    ],
    tools=[{"type": "mcp_toolset", "mcp_server_name": "example-mcp"}],
    betas=["mcp-client-2026-11-21"],
)

print(response)
```

响应可能以 [`mcp_tool_listing` 块](#固定-mcp-服务器的工具列表beta)开头，请按 `type` 找 `mcp_tool_result` 块。其 `content` 中的每张图像是 base64 `image` 块：

```json
{
  "type": "mcp_tool_result",
  "tool_use_id": "mcptoolu_014Q35RayjACSWkSj4X2yov1",
  "is_error": false,
  "content": [
    {
      "type": "text",
      "text": "Revenue by quarter"
    },
    {
      "type": "image",
      "source": {
        "type": "base64",
        "media_type": "image/png",
        "data": "iVBORw0KGgoAAAANSUhEUgAA..."
      }
    }
  ]
}
```

### 续聊含图像的对话

把助手消息原样回传，并继续发送 `mcp-client-2026-11-21`。若改用其他 `mcp-client` header，请求中 `mcp_tool_result` 块含图像会返回 400。

回传的图像计入请求的[图像上限](https://platform.claude.com/docs/en/build-with-claude/vision#image-limits-and-costs)。

### API 忽略图像的情形

API 略去某张图像时，你会和 Claude 各自收到一个 `text` 块替代，响应继续。该块会说明有图像被略去，但措辞可能变化——把它当图像读之前，先检查块的 `type`。

以下情形 API **总是**略去图像：

- 请求未发送 `mcp-client-2026-11-21`
- 工具报告错误
- 使用 Claude Mythos Preview 或 Claude 4.7 及更早模型
- 使用[托管在 Azure 上的](https://platform.claude.com/docs/en/build-with-claude/claude-in-microsoft-foundry#hosting-options) Microsoft Foundry 部署

以下情形 API **可能**略去图像：

- 图像为动图、过小，或格式不是 JPEG、PNG、GIF、WebP
- 图像过大或数量过多
- 工具在[后备模型](https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback/server-side-fallback)接管后才返回图像
- 请求开启了[工具结果清理](https://platform.claude.com/docs/en/build-with-claude/context-editing#tool-result-clearing)
- 请求包含被 API 识别为健康或金融服务的工具或 MCP 服务器
- 你的组织或工区使用[客户托管加密密钥](https://platform.claude.com/docs/en/manage-claude/cmek)、[访问透明化](https://platform.claude.com/docs/en/manage-claude/access-transparency)或[零数据保留](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)

## 多个 MCP 服务器

在 `mcp_servers` 中包含多个服务器定义、并在 `tools` 数组中为每个服务器配一个 MCPToolset，即可连接多个 MCP 服务器：

```json
{
  "model": "claude-opus-5-6",
  "max_tokens": 1000,
  "messages": [
    {
      "role": "user",
      "content": "Use tools from both mcp-server-1 and mcp-server-2 to complete this task"
    }
  ],
  "mcp_servers": [
    {
      "type": "url",
      "url": "https://mcp.example1.com/sse",
      "name": "mcp-server-1",
      "authorization_token": "TOKEN1"
    },
    {
      "type": "url",
      "url": "https://mcp.example2.com/sse",
      "name": "mcp-server-2",
      "authorization_token": "TOKEN2"
    }
  ],
  "tools": [
    {
      "type": "mcp_toolset",
      "mcp_server_name": "mcp-server-1"
    },
    {
      "type": "mcp_toolset",
      "mcp_server_name": "mcp-server-2",
      "default_config": {
        "defer_loading": true
      }
    }
  ]
}
```

工具很多时，Claude 依据工具名和描述做选择。清晰、具体的工具描述能提升选择准确性。工具集庞大（跨多个服务器的数十个工具）时，考虑启用 [`defer_loading`](#工具配置选项) 配合[工具搜索工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)，让每次查询只浮现相关工具。

## 认证

需要 OAuth 认证的 MCP 服务器，你要提供访问令牌。MCP 连接器 beta 支持在服务器定义中传 `authorization_token` 参数。调用 API 前先走完 OAuth 流程拿到令牌，并按需刷新。

### 测试用访问令牌的获取

MCP Inspector 可以引导你完成测试用令牌的获取：

1. 运行 inspector（需已安装 Node.js）：
   ```bash
   npx @modelcontextprotocol/inspector
   ```
2. 在左侧边栏 **Transport type** 选 **SSE** 或 **Streamable HTTP**
3. 输入 MCP 服务器的 URL
4. 在右侧区域，点击 **Need to configure authentication?** 后的 **Open Auth Settings**
5. 点击 **Quick OAuth Flow** 并在 OAuth 页面完成授权
6. 按 inspector 的 **OAuth Flow Progress** 提示点击 **Continue**，直到 **Authentication complete**
7. 复制 `access_token` 的值
8. 粘贴到 MCP 服务器配置的 `authorization_token` 字段

### 使用访问令牌

```json
{
  "mcp_servers": [
    {
      "type": "url",
      "url": "https://example-server.modelcontextprotocol.io/sse",
      "name": "authenticated-server",
      "authorization_token": "YOUR_ACCESS_TOKEN_HERE"
    }
  ]
}
```

OAuth 流程的详细解释，见 MCP 规范的[授权章节](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)。

## 客户端 MCP 辅助函数

如果你自行管理 MCP 客户端连接（例如本地 stdio 服务器、MCP prompts、MCP resources），SDK 提供在 MCP 类型与 Claude API 类型之间转换的辅助函数，免去在 MCP SDK（如 [TypeScript MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk)）与 Anthropic SDK 之间手写转换代码。

远程 URL 可达、且只需要工具支持时，用 [`mcp_servers` API 参数](#在-messages-api-中使用-mcp-连接器)；需要本地服务器、prompts、resources 或想要更多连接控制时，用客户端辅助函数。

### 安装

同时安装 Anthropic SDK 与 MCP SDK。Python 的 MCP 辅助函数包含在 `mcp` extra 中，要求 Python 3.10+：

```bash
pip install "anthropic[mcp]"
```

### 可用辅助函数

```python
from anthropic.lib.tools.mcp import (
    async_mcp_tool,
    mcp_message,
    mcp_resource_to_content,
    mcp_resource_to_file,
)
```

| 辅助函数 | 说明 |
| --- | --- |
| `async_mcp_tool(tool, mcp_client)` | 把 MCP 工具转换为 Claude API 工具，配合 `client.beta.messages.tool_runner()` 使用 |
| `mcp_message(message)` | 把 MCP prompt 消息转换为 Claude API 消息格式 |
| `mcp_resource_to_content(resource)` | 把 MCP 资源转换为 Claude API 内容块 |
| `mcp_resource_to_file(resource)` | 把 MCP 资源转换为可上传的文件对象 |

### 使用 MCP 工具

转换 MCP 工具，配合 SDK 的[工具运行器](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-runner)（自动处理工具执行）：

```python
from anthropic.lib.tools.mcp import async_mcp_tool
from mcp import ClientSession
from mcp.client.stdio import StdioServerParameters, stdio_client

client = AsyncAnthropic()


async def main() -> None:
    # 连接 MCP 服务器
    server_params = StdioServerParameters(command="mcp-server")
    async with stdio_client(server_params) as (read, write):
        async with ClientSession(read, write) as mcp_client:
            await mcp_client.initialize()

            # 列出工具并转换为 Claude API 格式
            tools_result = await mcp_client.list_tools()
            runner = client.beta.messages.tool_runner(
                model="claude-opus-5-6",
                max_tokens=1024,
                messages=[
                    {"role": "user", "content": "What tools do you have available?"},
                ],
                tools=[async_mcp_tool(tool, mcp_client) for tool in tools_result.tools],
            )

            final_message = await runner.until_done()
            print(final_message)


asyncio.run(main())
```

### 使用 MCP prompts

把 MCP prompt 消息转换为 Claude API 消息格式：

```python
from anthropic.lib.tools.mcp import mcp_message

prompt = await mcp_client.get_prompt(name="my-prompt")
response = await client.beta.messages.create(
    model="claude-opus-5-6",
    max_tokens=1024,
    messages=[mcp_message(message) for message in prompt.messages],
)

print(response)
```

### 使用 MCP resources

把 MCP 资源转换为消息中的内容块，或转换为可上传的文件对象：

```python
from anthropic.lib.tools.mcp import (
    mcp_resource_to_content,
    mcp_resource_to_file,
)

# 作为消息中的内容块
resource = await mcp_client.read_resource(uri="file:///path/to/doc.txt")
response = await client.beta.messages.create(
    model="claude-opus-5-6",
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": [
                mcp_resource_to_content(resource),
                {"type": "text", "text": "Summarize this document"},
            ],
        }
    ],
)
print(response)

# 作为文件上传
file_resource = await mcp_client.read_resource(
    uri="file:///path/to/data.json",
)
uploaded = await client.files.upload(
    file=mcp_resource_to_file(file_resource),
)
print(uploaded.id)
```

### 错误处理

当 MCP 值不被 Claude API 支持时，转换函数会抛出 `UnsupportedMCPValueError`（Go 中以 error 返回）。可能发生在不支持的内容类型、MIME 类型或资源链接上（资源链接请先用你的 MCP 客户端解析再转换）。

## 批量请求

可以在 [Message Batches API](https://platform.claude.com/docs/en/build-with-claude/batch-processing) 请求中包含 `mcp_servers`。经批处理 API 的 MCP 工具调用与常规 Messages API 请求同价。

## 为组织关闭 MCP 连接器

组织管理员可在 Claude Console 的 [**Capabilities**](https://platform.claude.com/settings/capabilities) 页面关闭 **Allow access to the MCP connector**。该设置默认开启，变更生效最多需一小时。关闭后：

- 含 `mcp_servers` 的 Messages API 请求失败，错误码 `organization_mcp_servers_disabled`
- 消息批处理中，每个含 `mcp_servers` 的请求得到 `errored` 结果
- 在 Claude Managed Agents 中，[会话无法使用 MCP 服务器](https://platform.claude.com/docs/en/managed-agents/mcp-connector#when-your-organization-turns-off-the-mcp-connector)

该设置仅在 Claude API、AWS 上的 Claude Platform、Google Cloud 上的 Claude Models（Anthropic 托管）可用。

此设置不影响你自行运行的 MCP 客户端。要继续使用 MCP 工具，可用[客户端 MCP 辅助函数](#客户端-mcp-辅助函数)运行自己的客户端。

## 数据保留

MCP 连接器不受 ZDR 协议约束。与 MCP 服务器交换的数据（包括工具定义与执行结果）按 Anthropic 标准数据保留政策留存。

## 迁移指南

若你仍在用已弃用的 `mcp-client-2025-04-04` beta header，按本指南迁移到 `mcp-client-2025-11-20`。

### 关键变化

1. **新 beta header**：从 `mcp-client-2025-04-04` 改为 `mcp-client-2025-11-20`
2. **工具配置搬家**：工具配置现在放在 `tools` 数组的 MCPToolset 对象中，而非服务器定义里
3. **更灵活的配置**：新模式支持白名单、黑名单与按工具配置

### 迁移步骤

**之前（弃用）：**

```json
{
  "model": "claude-opus-5-6",
  "max_tokens": 1000,
  "messages": [],
  "mcp_servers": [
    {
      "type": "url",
      "url": "https://mcp.example.com/sse",
      "name": "example-mcp",
      "authorization_token": "YOUR_TOKEN",
      "tool_configuration": {
        "enabled": true,
        "allowed_tools": ["tool1", "tool2"]
      }
    }
  ]
}
```

**之后（现行）：**

```json
{
  "model": "claude-opus-5-6",
  "max_tokens": 1000,
  "messages": [],
  "mcp_servers": [
    {
      "type": "url",
      "url": "https://mcp.example.com/sse",
      "name": "example-mcp",
      "authorization_token": "YOUR_TOKEN"
    }
  ],
  "tools": [
    {
      "type": "mcp_toolset",
      "mcp_server_name": "example-mcp",
      "default_config": {
        "enabled": false
      },
      "configs": {
        "tool1": { "enabled": true },
        "tool2": { "enabled": true }
      }
    }
  ]
}
```

### 常见迁移对照

| 旧模式 | 新模式 |
| --- | --- |
| 无 `tool_configuration`（全部工具启用） | 无 `default_config` 与 `configs` 的 MCPToolset |
| `tool_configuration.enabled: false` | `default_config.enabled: false` 的 MCPToolset |
| `tool_configuration.allowed_tools: [...]` | `default_config.enabled: false` 且在 `configs` 中放行特定工具的 MCPToolset |

## 弃用版本：mcp-client-2025-04-04

该版本已弃用，请按上方[迁移指南](#迁移指南)迁移到 `mcp-client-2025-11-20`。

旧版把工具配置直接放在 MCP 服务器定义中：

```json
{
  "mcp_servers": [
    {
      "type": "url",
      "url": "https://example-server.modelcontextprotocol.io/sse",
      "name": "example-mcp",
      "authorization_token": "YOUR_TOKEN",
      "tool_configuration": {
        "enabled": true,
        "allowed_tools": ["example_tool_1", "example_tool_2"]
      }
    }
  ]
}
```

### 弃用字段说明

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `tool_configuration` | object | **弃用**：改用 `tools` 数组中的 MCPToolset |
| `tool_configuration.enabled` | boolean | **弃用**：改用 MCPToolset 的 `default_config.enabled` |
| `tool_configuration.allowed_tools` | array | **弃用**：改用 MCPToolset 的 `configs` 白名单模式 |

## 可用性

**云平台：Claude API**

- Messages API：需要 `mcp-client-2026-11-21`、`mcp-client-2026-09-15` 或 `mcp-client-2025-11-20` 之一

### 数据处理

- 端点：`/v1/messages`（含 `mcp_servers`）
- **零数据保留（ZDR）**：不适用——按标准政策保留数据
- **HIPAA**：不适用