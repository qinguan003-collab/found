---
title: Claude 官方文档汉化 · 索引
created: 2027-01-02
tags: [MOC, Claude, 汉化]
---

# Claude 官方文档汉化 · 索引

本文件夹收录 Claude Platform 官方文档的中文全文汉化版（信达雅原则，代码块保留英文）。层级关系与官方左侧导航一致。

## 层级总览（对应原站导航）

```text
Claude Platform Docs
└── Agents and tools（智能体与工具）
    ├── MCP（板块）
    │   └── MCP 连接器（远程 MCP 服务器）
    └── 技能（Agent Skills，板块）
        ├── 1. Agent Skills 概览
        ├── 2. Agent Skills 快速入门
        ├── 3. 技能编写最佳实践
        ├── 4. 企业级技能治理
        └── 5. 在 API 中使用 Agent Skills（API 技能）
```

> 说明：原站中「在 API 中使用 Agent Skills」位于 Build with Claude 分组，但左侧导航把它挂在「技能」板块下（截图序号⑦），此处按导航层级归入技能板块。

## 技能板块（Agent Skills）

1. [[Agent Skills 概览]] —— 概念、三级加载、平台支持、结构规范、安全须知
2. [[Agent Skills 快速入门]] —— 十分钟上手：列出技能 → 创建 PPT → 下载文件
3. [[技能编写最佳实践]] —— 核心原则、命名、渐进式披露、工作流、评测、反模式
4. [[企业级技能治理]] —— 风险分级、审查清单、内容扫描、生命周期、版本策略
5. [[在API中使用Agent Skills]] —— container 参数、Skills API 管理、版本、迁移指南

## MCP 板块

- [[MCP连接器（远程MCP服务器）]] —— 无客户端直连远程 MCP：mcp_servers / mcp_toolset、白名单黑名单、固定工具列表、图像返回

## 目录结构

```text
Claude官方文档汉化/
├── 索引max.md            ← 本文件
├── 技能/                 ← 原站「技能」板块 5 页
└── MCP/                  ← 原站「MCP」板块 1 页
```

每篇文件头部带 `nav` 元数据（section / parent / order / prev / next），可在 Obsidian 中按序阅读。

## 原文来源

- 技能：https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
- MCP：https://platform.claude.com/docs/en/agents-and-tools/mcp-connector