---
标题: "Lessons from Building Claude Code: How We Use Skills（汉化）"
作者: "Thariq (@trq212)，前 Anthropic Claude Code 成员"
来源: "https://x.com/trq212/status/2033949937936085378"
发布时间: "2026-03-17"
汉化时间: "2027-01-02"
数据: "约 706 万浏览 / 16,407 赞 / 43,201 收藏"
标签: [AI测试, Claude-Code, Skills, 智能体, 汉化]
---

# 从构建 Claude Code 中学到的：我们如何使用 Skills

> 原文：Lessons from Building Claude Code: How We Use Skills — Thariq (@trq212)
> 说明：全文汉化，个别小节原文配有示例截图，图中代码内容未收录。

Skills 已经成为 Claude Code 中最常用的扩展点之一。它灵活、容易创建、也容易分发。

但这种灵活性也让人难以判断怎样用才最有效：什么类型的 skill 值得做？写好一个 skill 的秘诀是什么？什么时候该分享给别人？

我们在 Anthropic 内部大量使用 skills，有数百个 skill 在活跃使用中。以下是我们用 skills 加速开发所总结出的经验。

## 什么是 Skills？

如果你刚开始接触 skills，建议先读[官方文档](https://code.claude.com/docs/en/skills)，或看我们最新的 [Agent Skills 入门课程（Skilljar）](https://anthropic.skilljar.com/introduction-to-agent-skills)。本文假设你已对 skills 有基本了解。

关于 skills 的一个常见误解是「它们只是 markdown 文件」。但 skills 最有意思的地方恰恰在于它们不只是文本文件——**它们是一个个文件夹**，里面可以包含脚本、资源文件、数据等，Agent 可以去发现、探索和操作这些东西。

在 Claude Code 中，skills 还有丰富的[配置选项](https://code.claude.com/docs/en/skills#frontmatter-reference)，包括注册动态 hooks。

我们发现，Claude Code 里最有趣的那些 skill，往往正是创造性地使用了这些配置项和文件夹结构。

## Skills 的九种类型

我们把所有的 skills 盘点了一遍，发现它们会自然聚成几类。**好的 skill 通常干净地落在某一类里；定位模糊的 skill 往往横跨好几类。** 这不是一个权威清单，但可以帮你检查团队里还缺什么。

### 1. 库与 API 参考（Library & API Reference）

解释某个库、CLI 或 SDK 如何正确使用的 skill。既可以是内部库，也可以是 Claude Code 有时用不太对的常见库。这类 skill 通常包含一个参考代码片段文件夹，以及一份「坑点清单」（gotchas），提醒 Claude 写脚本时避开。

**例子：**
- **billing-lib** —— 内部计费库：边界情况、易踩的坑等
- **internal-platform-cli** —— 内部 CLI 封装的每个子命令，附使用时机示例
- **frontend-design** —— 让 Claude 更擅长你的设计系统

### 2. 产品验证（Product Verification）

描述如何测试或验证代码是否正常工作的 skill。通常配合 playwright、tmux 等外部工具来做验证。

验证类 skill 对确保 Claude 的输出正确极其有用。**让一个工程师花一整周专门打磨你的验证 skill，都是值得的。**

可以考虑这些手段：让 Claude 把自己的输出录成视频，让你能确切看到它测了什么；或者在每一步强制做程序化的状态断言。这些通常靠 skill 里附带的各种脚本来实现。

**例子：**
- **signup-flow-driver** —— 在无头浏览器里跑完 注册 → 邮箱验证 → 引导流程，每个步骤都有断言状态的 hook
- **checkout-verifier** —— 用 Stripe 测试卡驱动结账 UI，验证发票确实落到正确状态
- **tmux-cli-driver** —— 用于需要 TTY 的交互式 CLI 测试

### 3. 数据获取与分析（Data Fetching & Analysis）

连接你的数据和监控体系的 skill。这类 skill 可能包含带凭证取数的库、特定的看板 ID 等，以及常见工作流或取数方式的说明。

**例子：**
- **funnel-query** —— 「要看 注册 → 激活 → 付费 的漏斗该 join 哪些事件表」，外加哪个表才有权威 user_id
- **cohort-compare** —— 对比两个群组的留存或转化，标记统计显著的差异，附上分群定义的链接
- **grafana** —— 数据源 UID、集群名称、「问题 → 该看哪个看板」查找表

### 4. 业务流程与团队自动化（Business Process & Team Automation）

把重复性工作流压缩成一条命令的 skill。这类 skill 的指令本身通常很简单，但对其他 skill 或 MCP 可能有较复杂的依赖。**把之前的结果存进日志文件，有助于模型保持一致，并反思工作流此前的执行情况。**

**例子：**
- **standup-post** —— 聚合你的工单系统、GitHub 动态和此前的 Slack 消息 → 生成只讲增量的站会汇报
- **create-<工单系统>-ticket** —— 强制 schema（合法枚举值、必填字段）+ 建单后的流程（提醒 reviewer、在 Slack 发链接）
- **weekly-recap** —— 已合并的 PR + 已关闭的工单 + 部署记录 → 格式化的周报

### 5. 代码脚手架与模板（Code Scaffolding & Templates）

为代码库中特定功能生成框架样板代码的 skill。可以把这类 skill 和可组合的脚本搭配使用。当你的脚手架包含纯代码覆盖不了的自然语言要求时，这类 skill 尤其有用。

**例子：**
- **new-<框架>-workflow** —— 按你们的注解规范脚手架一个新服务/工作流/处理器
- **new-migration** —— 迁移文件模板 + 常见坑点
- **create-app** —— 新建内部应用，预置好你们的鉴权、日志和部署配置

### 6. 代码质量与评审（Code Quality & Review）

在团队内强制代码质量、辅助代码评审的 skill。可以包含确定性的脚本或工具以获得最大的稳健性。你可能想让这类 skill 作为 hook 的一部分或在 GitHub Action 里自动运行。

**例子：**
- **adversarial-review** —— 起一个「新眼睛」子代理来挑刺、落实修复、迭代到 findings 只剩吹毛求疵为止
- **code-style** —— 强制代码风格，尤其是 Claude 默认做不好的那些风格
- **testing-practices** —— 如何写测试、该测什么

### 7. CI/CD 与部署（CI/CD & Deployment）

帮你在代码库内取代码、推代码、部署代码的 skill。这类 skill 可能引用其他 skill 来收集数据。

**例子：**
- **babysit-pr** —— 盯着一个 PR → 重试 flaky 的 CI → 解决合并冲突 → 开启自动合并
- **deploy-<服务>** —— 构建 → 冒烟测试 → 带错误率对比的灰度放量 → 回归时自动回滚
- **cherry-pick-prod** —— 独立 worktree → cherry-pick → 解决冲突 → 按模板提 PR

### 8. 排查手册（Runbooks）

从一个症状（比如一条 Slack 讨论、一个告警、一个错误特征）出发，走一遍跨多工具的排查，产出结构化报告的 skill。

**例子：**
- **<服务>-debugging** —— 为你流量最大的服务维护「症状 → 工具 → 查询模式」的映射
- **oncall-runner** —— 拉取告警 → 排查常见嫌疑 → 格式化输出结论
- **log-correlator** —— 给定一个请求 ID，从每个可能经手的系统里拉出匹配的日志

### 9. 基础设施运维（Infrastructure Operations）

执行日常维护和运维流程的 skill——其中有些涉及破坏性操作，护栏（guardrails）很值。这类 skill 让工程师在关键操作中更容易遵循最佳实践。

**例子：**
- **<资源>-orphans** —— 找到孤儿 pod/卷 → 发到 Slack → 观察期 → 用户确认 → 级联清理
- **dependency-management** —— 你们团队的依赖审批流程
- **cost-investigation** —— 「为什么存储/流量费突然飙升」，附带具体的 bucket 和查询模式

## 写好 Skill 的技巧

决定了要做哪个 skill 之后，怎么写？以下是我们总结的最佳实践、技巧和窍门。

我们最近还发布了 [Skill Creator](https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills)，让在 Claude Code 里创建 skill 更容易。

### 不要陈述显而易见的东西

Claude Code 对你的代码库已经知道很多，Claude 本身也懂大量编码知识，包括许多默认见解。如果你发布的 skill 主要是传递知识，请聚焦于那些**能把 Claude 推出它默认思维方式**的信息。

[frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) 是绝佳范例——由 Anthropic 的一位工程师通过与客户反复迭代打磨 Claude 的设计品味而成，专门避开 Inter 字体、紫色渐变这类俗套。

### 建一个 Gotchas（坑点）小节

任何 skill 里信息密度最高的内容就是 Gotchas 小节。这些内容应当从 Claude 使用你的 skill 时反复踩到的失败点中逐步积累而来。理想状态是随时间不断更新 skill，把这些坑沉淀下来。

### 利用文件系统与渐进式披露（Progressive Disclosure）

前面说过：skill 是个文件夹，不只是 markdown 文件。**你应该把整个文件系统当作一种上下文工程和渐进式披露的手段。** 告诉 Claude 你的 skill 里有哪些文件，它会在合适的时机去读。

最简单的渐进式披露形式，是指向其他 markdown 文件供 Claude 使用。比如，把详细的函数签名和用法示例拆到 `references/api.md`。

另一个例子：如果你 skill 的最终产出是一个 markdown 文件，可以在 `assets/` 里放一个模板文件供复制使用。

你可以有 references、scripts、examples 等文件夹，让 Claude 更高效地工作。

### 不要把 Claude「铺在铁轨上」（Avoid Railroading）

Claude 通常会努力遵循你的指令，而因为 skill 是高度可复用的，你要小心指令写得过于死板。**给出它需要的信息，但保留因地制宜的灵活性。**（原文此处附有示例图）

### 想清楚初始化设置（Setup）

有些 skill 需要用户提供一些上下文才能用。比如一个把站会汇报发到 Slack 的 skill，你可能希望 Claude 询问发到哪个频道。

一个好模式是把设置信息存在 skill 目录下的 `config.json` 文件里（如上面的例子）。如果没配置过，Agent 就向用户询问。

如果你想让 Agent 提出结构化的选择题，可以指示 Claude 使用 AskUserQuestion 工具。

### Description 字段是给模型看的

Claude Code 在会话开始时，会用每个 skill 的 description 构建一份可用 skill 清单。Claude 就是扫这份清单来判断「这个请求有没有对应的 skill」。所以 **description 不是摘要，而是「什么时候该触发这个 skill」的说明。**

### 记忆与数据存储

有些 skill 可以通过在内部存数据来实现「记忆」。存储方式从简单的追加式文本日志、JSON 文件，到复杂的 SQLite 数据库都可以。

比如 standup-post skill 可以维护一个 standups.log，记录每次写的汇报——下次运行时，Claude 读自己的历史，就能说出和昨天相比有什么变化。

**注意：存放在 skill 目录里的数据可能会在升级 skill 时被删除。** 所以应存到稳定的目录。目前我们提供 `${CLAUDE_PLUGIN_DATA}`，作为每个插件专属的稳定数据目录。

### 存放脚本与生成代码

你能给 Claude 的最强大工具之一就是代码。给 Claude 现成的脚本和函数库，能让它把轮次花在「组合」上——决定下一步做什么——而不是重新拼样板代码。

比如在你的数据科学 skill 里，可以带一个从事件源取数的函数库。Claude 就能现场组合这些辅助函数，对「周二发生了什么？」这类提示做更高级的分析。（原文此处附有示例代码图）

### 按需 Hooks（On Demand Hooks）

Skill 可以包含**只在该 skill 被调用时激活、持续到会话结束**的 hooks。适合那些你不想常驻、但某些时刻极其好用的「观点强烈」的 hooks。

例如：

- **/careful** —— 通过 PreToolUse 匹配器拦截 Bash 里的 `rm -rf`、`DROP TABLE`、force-push、`kubectl delete`。只在你知道要动生产环境时才开——常开会把人逼疯
- **/freeze** —— 拦截一切对指定目录之外的 Edit/Write。调试时很有用：「我想加日志，但总忍不住顺手『修』不相关的代码」

## 分发 Skills

Skill 最大的好处之一就是能分享给整个团队。分享方式有两种：

- 把 skill 签入仓库（`./.claude/skills` 目录下）
- 做成插件，建一个 Claude Code Plugin Marketplace 供用户上传和安装插件（详见[文档](https://code.claude.com/docs/en/plugin-marketplaces)）

对于仓库不多的小团队，签入仓库就够用。但每个签入的 skill 都会占用一点模型上下文。规模变大后，内部插件市场可以分发 skill，并让团队成员自己决定装哪些。

### 管理一个 Marketplace

哪些 skill 能进市场？怎么提交？我们没有中央审批团队，而是让最有用的 skill 自然长出来。想让大家试用的话，先上传到 GitHub 的沙箱文件夹，在 Slack 或其他论坛里推荐给同事。等 skill 积累了使用热度（由 skill 的所有者自行判断），再提 PR 移入市场。

一个提醒：**做出糟糕或冗余的 skill 非常容易**，所以发布前务必有某种筛选机制。

### 组合 Skills

你可能需要 skill 之间互相依赖。比如一个文件上传 skill，和一个「生成 CSV 并上传」的 skill。这种依赖管理目前市场和 skill 原生都不支持，但你可以**按名称引用其他 skill**，只要它们已安装，模型就会调用。

### 衡量 Skills

为了了解 skill 的使用情况，我们用 PreToolUse hook 记录全公司的 skill 使用情况（[示例代码](https://gist.github.com/ThariqS/24defad423d701746e23dc19aace4de5)）。这样我们能发现哪些 skill 很受欢迎、哪些没有像预期那样被触发。

## 结语

Skills 对 Agent 来说是极其强大且灵活的工具，但现在还早，我们都在摸索怎么用好它。

把这篇当成一袋「被验证过有效的实用技巧」，而不是权威指南。理解 skill 最好的方式就是上手、实验、看看哪些对你有效。我们的大多数 skill 起点只是几行文字加一条坑点，因为不断有人在 Claude 踩到新边界时补充它们，才越变越好。

希望有帮助，有问题随时找我。

---

## 汉化者附注（与测试工作的关联）

- 这篇的「产品验证（Product Verification）」一节对 AI 测试从业者最有参考价值：把**验证 skill 当作独立工程去投入**（原话：值得让工程师花一周专门打磨），配合 playwright/tmux 驱动真实 UI、每步做状态断言、录视频佐证——和我们做智能化测试用例生成时的「生成+验证闭环」思路同源。
- 「Gotchas 小节」= 失败案例沉淀。等价于我们做评测集时的 badcase 回流机制。
- 相关本地笔记：`如何构建Agent技能.md`、`2027-01-02-skill编写优化提示词.md`（同目录）。
