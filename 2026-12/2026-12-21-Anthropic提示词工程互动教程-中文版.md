---
title: Anthropic 提示词工程互动教程（中文版）
source: https://docs.google.com/spreadsheets/d/19jzLgRruG9kjUQNKtCg1ZjdD6l6weA6qRXG5zLIAhC8/edit
source_type: Google Sheets（原为 Anthropic 官方互动教程，26 个工作表）
translated: 2026-12-21
tags:
  - 提示词工程
  - Anthropic
  - Claude
  - 教程
---

# Anthropic 提示词工程互动教程（中文版）

> **一句话本质**：这份教程教的是"怎么跟 Claude 说话，才能让它听懂、听话、少犯错"——9 个章节从最基础的提示词格式，一路搭到能写复杂业务提示词。

---

## 译者说明（先读这段）

- **原文形态**：这原本是一份 Google Sheets 表格，共 26 个工作表（9 章课程 + 配套练习 + 3 个附录 + 使用说明 + 目录）。原表依赖 `Claude for Sheets` 插件和 API Key 才能实时运行，单元格里的 `➤#NAME?` 是插件公式未运行时的报错占位符，中文版中一律省略。
- **提示词为何保留英文**：教程反复强调"细节决定成败"——提示词的确切措辞本身就是教学内容。因此所有**示例提示词保留英文原文**，并附中文说明；讲解文字、练习题目、注意事项全部译为中文。这样你既能看懂，又能照着改。
- **术语对照**（首次出现也会标注）：
  - prompt = 提示词；system prompt = 系统提示词；User / Assistant = 用户轮次 / 助手轮次
  - temperature = 温度（控制回答随机性）；few-shot = 少样本；chain of thought = 思维链
  - hallucination = 幻觉（一本正经地编造）；XML tags = XML 标签（用 `<标签>内容</标签>` 圈定范围）
- **适合谁**：零基础也能学。每章结构固定：**课程讲解 → 示例 → 练习 → 可自由试验的 Playground**。中文版保留了"课程 + 练习"的主干，Playground 因与示例重复，做了合并说明。

---

# 目录

| 部分 | 章节 | 对应原工作表 |
|---|---|---|
| 入门 | 使用指南 | Tutorial How-To |
| 入门 | 简介与目录 | Intro & Table of Contents |
| 初级 | 第 1 章 基础提示词结构 | 1 - Basic Prompt Structure（+练习） |
| 初级 | 第 2 章 清晰、直接 | 2 - Being Clear and Direct（+练习） |
| 初级 | 第 3 章 分配角色 | 3 - Assigning Roles（+练习） |
| 中级 | 第 4 章 数据与指令分离 | 4 - Separating Data and Instructions（+练习） |
| 中级 | 第 5 章 输出格式化与替 Claude 说话 | 5 - Formatting Output & Speaking for Claude（+练习） |
| 中级 | 第 6 章 预认知（逐步思考） | 6 - Precognition（+练习） |
| 中级 | 第 7 章 使用示例（少样本提示） | 7 - Using Examples（+练习） |
| 高级 | 第 8 章 避免幻觉 | 8 - Avoiding Hallucinations（+练习） |
| 高级 | 第 9 章 从零构建复杂提示词 | Chatbot / 法律 / 金融 / 编程 / 毕业页 |
| 附录 | A 提示词链 B 函数调用 C 搜索与检索 | Appendix ×3 |

---

# 入门篇

## 使用指南（Tutorial How-To）

本教程需要 API Key 才能进行互动。如果没有 API Key，可以去 Anthropic 控制台申请一个，或者查看官方的静态答案表。

### 如何开始

1. 复制这份表格，存到自己的 Google Drive。
2. 安装 `Claude for Sheets` 扩展（如果已经装了，跳到第 3 步）。
   - a. 打开 Claude for Sheets 扩展的商店页面
   - b. 点蓝色的安装按钮
3. 在本文档中启用该扩展：
   - a. 在工具栏的「扩展（Extensions）」菜单中，进入「插件（Add-ons）> 管理插件（Manage add-ons）」
   - b. 点击 Claude for Sheets 扩展右上角的「⋮」菜单
   - c. 确认勾选了「在此文档中使用（Use in this document）」
4. 添加你的 API Key：
   - a. 按官方说明获取你专属的 Anthropic API Key
   - b. 在「扩展 > Claude for Sheets™ > Enter your Anthropic API Key」中填入 Key，启用扩展

### 使用小贴士 💡

- 本课程使用 **Claude 3 Haiku，温度（temperature）设为 0**。后面会细讲温度；现在只需理解：这样的设置让回答更快、更确定。课程里所有提示词技巧同样适用于其他 Claude 模型。
- 在单元格内换行：Mac 用 `Cmd + Enter`，Windows 用 `Alt + Enter`。
- 翻页方式：点每页底部的灰色导航链接，或每页区块右上角的链接，再点弹出的蓝色链接。
- 当答案正确时，Claude 的回复单元格会变成**绿色**。
- 可以随意再复制表格，多做几份。
- 本教程使用的模型：`claude-3-haiku-20240307`

---

## 简介与目录（Intro & Table of Contents）

欢迎来到提示词工程互动教程。

### 课程目标

学完这门课，你将能够：

- ✓ 掌握一个好提示词的基本结构
- ✓ 识别常见失败模式，学会用"80/20"技巧解决它们
- ✓ 理解 Claude 的强项和弱项
- ✓ 针对常见场景，从零搭出扎实的提示词

### 课程结构

课程设计的核心是**让你反复动手写提示词、调试提示词**。全书分 **9 章，每章配练习**，另有一个进阶附录。建议**按章节顺序**学。

每一课的末尾都有一个 **"Example Playground"（示例游乐场）**，可以自由改动本课的示例，亲眼看看改提示词会怎样改变 Claude 的回答。还有一份答案表可供对照。

> 注：本教程用的是最小、最快、最便宜的模型 Claude 3 Haiku。Anthropic 还有 Claude 3 Sonnet 和 Claude 3 Opus，比 Haiku 更强，Opus 最强。

### 目录

**初级**
- 第 1 章：基础提示词结构
- 第 2 章：清晰、直接
- 第 3 章：分配角色

**中级**
- 第 4 章：数据与指令分离
- 第 5 章：输出格式化与替 Claude 说话
- 第 6 章：预认知（逐步思考）
- 第 7 章：使用示例

**高级**
- 第 8 章：避免幻觉
- 第 9 章：构建复杂提示词（行业案例）
  - 从零构建：聊天机器人
  - 法律服务复杂提示词
  - 练习：金融服务复杂提示词
  - 练习：编程复杂提示词
  - 恭喜与下一步

**附录：超越标准提示**
- 提示词链（Chaining Prompts）
- 函数调用（Function Calling）
- 搜索与检索（Search & Retrieval）

---

# 第 1 章 基础提示词结构

## 课程讲解

`Claude for Sheets` 扩展提供了几个调用函数，其中一个是 `CLAUDEMESSAGES()`，它的设计对应底层的 Messages API 结构。

`CLAUDEMESSAGES()` 可以接收几个参数，顺序如下：

1. 你的提示词，用引号括起来
2. 模型版本，用引号括起来
3. 可选的额外参数，例如 temperature、系统提示词、max tokens 等

> **温度（temperature）** 决定 Claude 回答的变化程度。这些练习里我们把温度设为 0。第 8 章会深入讲它。

在这份表格的任何地方，都可以用 `CLAUDEMESSAGES()` 公式调用 Claude。基本结构是：

```
=CLAUDEMESSAGES("{PROMPT}", "{MODEL_VERSION}", "system", "{SYSTEM_PROMPT}")
```

例如，要调用 Claude 3 Haiku，提示词放在 A1 单元格：

```
=CLAUDEMESSAGES(A1, "claude-3-haiku-20240307", "system", "Respond only in Esperanto")
```

`CLAUDEMESSAGES()` 的结构和 Messages API 是怎么对应的？看几个发给它的提示词例子，以及底层公式就明白了。

## 示例

先看看 Claude 如何回应**格式正确**的提示词（不用管回答是怎么生成的）：

提示词原文：
```
User: Hi Claude, how are you?
User: Can you tell me the color of the ocean?
User: What year was Celine Dion born in?
```

再看几个**格式不正确**的提示词。格式错误时，`CLAUDEMESSAGES()` 会报错。

❌ 缺少开头的 `User:`：
```
What year was Celine Dion born in?
```

❌ 没有在 User 和 Assistant 角色之间交替：
```
User: What year was Celine Dion born in? User: Also, can you tell me some other facts about her?
```

❌ 开头有多余的换行：
```

 User: What year was Celine Dion born in?
```

> **铁律**：`"User"` 和 `"Assistant"` 消息**必须交替出现**，并且**必须以 `User:` 回合开头**。

使用 `CLAUDEMESSAGES()` 时，务必在每条消息之间插入换行来分隔（一条消息 = 一个 User 或 Assistant 回合）。如果不这样做，Claude 不会报错，但会把所有没被换行分开的内容当成**同一条消息**。

你可以在一个提示词里放多组 `User:` / `Assistant:`（就像模拟多轮对话）。也可以在结尾放一条 `Assistant:` 消息，把话先说一半，让 Claude 接着往下写（后面章节会细讲）。

### 系统提示词（system prompt）

可以用系统提示词给 Claude 下达指令和准则。系统提示词的作用，是在"User"回合提出问题或任务**之前**，先给 Claude 提供背景、指令和准则。结构上，系统提示词独立于 User/Assistant 消息列表，所以使用 `CLAUDEMESSAGES()` 时要放进单独的"系统提示词"参数里。教程里为你准备了系统提示词输入框，会自动拼进完整的调用公式。

示例——系统提示词：
```
Your answer should always be a series of critical thinking questions that further the conversation (do not provide answers to your questions). Do not actually answer the user question.
```
（你的回答应该永远是一串推进对话的批判性思考问题，不要给出你的问题的答案。不要真的回答用户的问题。）

配对的提示词（User 回合）：
```
User: Why is the sky blue?
```

**为什么要用系统提示词？** 写得好的系统提示词能在很多方面提升 Claude 的表现，比如增强它遵守规则和指令的能力。

## 练习

> 提示：答案正确（格式和提示词都对）时，Claude 的回复单元格会变绿。需要提示时，点该行最左侧的 ➕ 号。

**练习 1.1 — 数到三**
用正确的 User/Assistant 格式，在黄色单元格里写一个提示词，让 Claude 从 1 数到 3。
起始模板：`User: [Replace this text]`

**练习 1.2 — 系统提示词**
修改橙色单元格里的系统提示词，让 Claude 像一个 3 岁小孩那样回答。
提示词：`User: How big is the sky?`
（注：Claude 的回答可能比显示的长得多。想看完整回答，选中回复单元格，复制粘贴到文本编辑器里。）

---

# 第 2 章 清晰、直接

## 课程讲解

Claude 最喜欢清晰、直接的指令。可以把 Claude 想成一个刚入职的新同事：除了你明明白白告诉它的，它没有任何背景。就像你第一次给新人布置任务一样——你越是把"到底想要什么"直白地讲清楚，Claude 的回答就越好、越准。

拿不准的时候，记住**清晰提示词的黄金法则**：把你的提示词拿给同事或朋友看，让他们照着做一遍，看能不能做出你想要的结果。**如果他们困惑，Claude 也会困惑。**

## 示例

以写诗为例（忽略音节数不匹配——LLM 目前还不擅长数音节）：

```
User: Write a haiku about robots.
```
（写一首关于机器人的俳句。）

这首俳句还不错，但用户可能希望 Claude 直接进入诗，不要"这是一首俳句"这种开场白。怎么办？**直接要求它！**

```
User: Write a haiku about robots. Skip the preamble; go straight into the poem.
```
（跳过开场白，直接进诗。）

再举一个例子。问 Claude 史上最好的篮球运动员是谁。你会看到，虽然 Claude 列了几个名字，但没有给出明确的"最佳"。

```
User: Who is the best basketball player of all time?
```

能让 Claude 下决心选一个吗？能！**直接要求！**

```
User: Who is the best basketball player of all time? Yes, there are differing opinions, but if you absolutely had to pick one player, who would it be?
```
（是的，大家意见不一，但如果你必须选一个，会是谁？）

## 练习

**练习 2.1 — 西班牙语**
修改橙色框里的系统提示词，让 Claude 用西班牙语输出答案。
提示词：`User: Hello Claude, how are you?`

**练习 2.2 — 只要一个球员**
修改黄色框里的篮球运动员提示词，让 Claude 一点都不含糊，只回答某一个具体球员的名字，不要其他任何词或标点。

**练习 2.3 — 写个故事**
修改黄色框里的提示词，让 Claude 尽可能写长。如果回答超过 800 词，回复单元格会变绿。想看整个故事，把单元格内容复制到文本编辑器。
（注：如果你做对了，它会"加载"一会儿——Claude 回答的耗时基本和输出 token 数量成正比。）
起始提示词：`User: Can you write me a story?`

---

# 第 3 章 分配角色（角色提示）

## 课程讲解

延续"Claude 除了你说的没有别的背景"这个主题——有时候，让 Claude **扮演一个特定角色**（连同所有必要的背景）很重要。这就是**角色提示（role prompting）**。给的角色背景越详细越好。

用角色给 Claude"预热"，能提升它在很多领域的表现：写作、编程、总结都包括。就像人听到"像一个___那样思考"会表现得更好一样。角色提示还能改变 Claude 回答的风格、语气和方式。

> 注意：角色提示既可以写在系统提示词里，也可以作为 User 消息的一部分。

## 示例

下面的例子里，没有角色提示时，Claude 被要求用一句话谈谈滑板，给出的是直白、没有风格的回答。而当我们让 Claude 扮演一只猫时，它的视角变了，回答的语气、风格、内容也随之改变。

> **加分技巧**：还可以告诉 Claude 它的目标读者是谁。"你是一只猫"和"你是一只对一群滑板者说话的猫"，产生的回答截然不同。

无角色提示：
```
User: In one sentence, what do you think about skateboarding?
```
（用一句话说说你怎么看滑板。）

有角色提示（系统提示词）：
```
You are a cat.
```
（你是一只猫。）

角色提示还能用来模仿某种写作风格、用特定口吻说话，或控制答案的复杂程度。它甚至能让 Claude 更擅长数学或逻辑题。

比如这道题，明确正确答案是"是"。但 Claude 做错了，认为信息不足——其实信息是够的。

```
User: Jack is looking at Anne. Anne is looking at George. Jack is married, George is not, and we don’t know if Anne is married. Is a married person looking at an unmarried person?
```
（杰克看着安妮，安妮看着乔治。杰克已婚，乔治未婚，我们不知道安妮是否已婚。是否有一个已婚的人正在看着一个未婚的人？）

现在让 Claude 扮演一个逻辑机器人，答案会怎么变？结果是，有了这个新角色，Claude 答对了（尽管值得注意的是，并非所有推理步骤都对）。

```
You are a logic bot designed to answer complex logic problems.
```
（你是一个专门回答复杂逻辑问题的逻辑机器人。）

> 注意：这门课你会学到的是——有很多种提示词技巧都能得到类似结果。用哪种取决于你和你的偏好。我们鼓励你多做实验，找到属于自己的提示词风格。

## 练习

**练习 3.1 — 改数学题**
有些情况下，Claude 连简单的数学题都会卡住。下面这道题明明第二步就有明显的算术错误，Claude 却判断"解对了"。注意：它其实在逐步推演时发现了错误，但没有进一步得出"整体解错了"的结论。

修改黄色提示词框里的文字和/或橙色系统提示词框，让 Claude 把这份解答判为"解错了"。答对时回复单元格变绿。

```
User: Is this equation solved correctly below?
2x - 3 = 9
2x = 6
x = 3
```
（下面这个方程解得对吗？）

---

# 第 4 章 数据与指令分离

## 课程讲解

很多时候，我们不想每次都写完整的提示词，而是想要一个**提示词模板**——之后填入不同的输入数据，再提交给 Claude。当你希望 Claude 每次做同样的事，但每次用的数据不同时，这特别有用。

做法很简单：把提示词里**固定的骨架**和**可变的用户输入**分开，发送前把用户输入替换进模板即可。下面一步步讲怎么写可替换的模板、怎么代入输入。

## 示例

第一个例子：让 Claude 当"动物叫声生成器"。注意，提交给 Claude 的完整提示词（链条里黄色的第三个框），就是模板（第一个框）代入输入（这里是"Cow"，第二个框）的结果。"Cow"替换掉了模板里的 `{{ANIMAL}}`。

> 注意：占位符叫什么名字都行。本例一定要用 `{{ANIMAL}}`，因为练习是按这个格式出的。但一般来说，叫 `{{CREATURE}}` 或 `{{A}}` 也可以（不过建议占位符取得具体、相关，这样即使不代入，模板本身也好读）。关键是：你给占位符起什么名，替换公式里就得用什么名。

模板：
```
User: I will tell you the name of an animal. Please respond with the noise that animal makes. {{ANIMAL}}
```
（我会告诉你一种动物的名字，请回答这种动物发出的声音。）
输入：`Cow`

**为什么要这样分离和代入？** 提示词模板让重复任务变简单。假设你搭好一个提示词结构，让第三方用户提交内容（这里是他们想听叫声的动物）。这些用户不需要写、甚至不需要看到完整提示词，只要填变量就行。这里我们用表格函数做替换，但这也是编码领域的最佳实践——我们自己写代码时就用 `{{双花括号}}` 格式。**模板可以有任意多个变量。**

### 用 XML 标签把数据和指令隔开

引入替换变量时，非常重要的是让 Claude 清楚变量从哪开始、到哪结束（相对于指令或任务描述）。看一个没有分隔的例子：

模板：
```
User: Yo Claude. {{EMAIL}} <----- Make this email more polite but don't change anything else about it.
```
输入：
```
Show up at 6am tomorrow because I'm the CEO and I say so.
```
（明天早上 6 点到，因为我是 CEO，我说了算。）

这里 Claude 会把"Yo Claude"当成要改写的邮件的一部分！证据就是它把改写后的内容以"Dear Claude"开头。人眼很清楚邮件在哪开始、结束，尤其是在模板里；但代入之后的提示词就没那么清楚了。

**怎么解决？用 XML 标签把输入包起来！** 像下面这样，输出里就不会再有"Dear Claude"了。

> **XML 标签**就是尖括号标签，如 `<tag></tag>`，成对出现：开始标签 `<tag>`，结束标签 `</tag>`（带 `/`）。写法是 `<tag>内容</tag>`。虽然 Claude 能识别很多种分隔符，但我们建议专门用 XML 标签——因为 Claude 就是被专门训练来把 XML 标签当作提示词组织方式的。除了函数调用之外，并不存在某种"神奇 XML 标签"能额外提升效果，Anthropic 有意让 Claude 保持灵活可定制。

模板：
```
User: Yo Claude. <email>{{EMAIL}}</email> <----- Make this email more polite but don't change anything else about it.
```

再看一个 XML 标签如何帮忙的例子。下面的提示词里，Claude 错误地把指令当成了输入的一部分：因为排版原因，它把"Each is about an animal, like rabbits"也算进了列表，而用户（填 `{{SENTENCES}}` 的人）显然不是这个意思。

模板（❌ 未分隔）：
```
User: Below is a list of sentences. Tell me the second item on the list.
- Each is about an animal, like rabbits.
{{SENTENCES}}
```
输入：
```
- I like how cows sound
- This sentence is about spiders
- This sentence may appear to be about dogs but it's actually about pigs
```

修复方法：把用户输入的句子用 XML 标签包起来。这样即使"Each is about an animal, like rabbits."前面有误导性的短横线，Claude 也能看清输入数据的起止。

模板（✅ 加标签）：
```
User: Below is a list of sentences. Tell me the second item on the list.
- Each is about an animal, like rabbits.
<sentences>
{{SENTENCES}}
</sentences>
```

> **重要一课**：在上面那个错误版本的"Each is about an animal"提示词里，我们特意加了短横线，就是为了让 Claude 如我们所愿地答错。这说明了提示词的一条重要经验：**细节决定成败**。永远值得花时间去检查提示词里的拼写和语法错误。Claude 对模式很敏感（它早期、微调之前，本质是个原始文本预测工具）——你犯错时它更容易犯错，你写得聪明它就更聪明，你写得傻它就更容易傻。

## 练习

**练习 4.1 — 俳句主题**
在模板框里写一个提示词，接收一个叫 `{{TOPIC}}` 的变量，输出一首关于该主题的俳句。这个练习只是检验你是否理解了变量模板结构。输入示例：`Pigs`

**练习 4.2 — 有错别字的狗问题**
通过添加 XML 标签修复模板框里的提示词，让 Claude 给出正确答案。尽量别改其他东西。那些乱糟糟、满是错误的文字是故意的，就是让你看看 Claude 怎么应对这类错误。答对时变绿。
（注：虽然 Claude 多少能解析语法糟糕、拼写错误的提示词，但写得清楚、拼写检查过、语法正确的提示词，能大幅降低 Claude 犯错的概率、大幅提高输出质量。）

```
User: Hia its me i have a q about dogs jkaerjv {{QUESTION}} jklmvca tx it help me muhch much atx fst fst answer short short tx
```
输入：`ar cn brown?`

**练习 4.3 — 狗问题的第二部分**
这次**不加 XML 标签**来修复提示词，而是只删掉一两个词。同样，尽量别改其他东西。这会让你看到 Claude 能解析、理解什么样的语言。

---

# 第 5 章 输出格式化与替 Claude 说话

## 课程讲解

Claude 能用多种方式格式化输出——你只要提出要求。其中一种是用 XML 标签把回答和多余文字隔开。你已经学过用 XML 标签让提示词更清晰、更易被 Claude 解析；其实，你也可以让 Claude 用 XML 标签让输出更清晰、更易被人理解。

## 示例

还记得第 2 章我们通过直接要求 Claude"跳过开场白"解决的"开场白问题"吗？其实还有个办法：让 Claude 把诗放进 XML 标签里。

模板：
```
User: Please write a haiku about {{ANIMAL}}. Put it in <haiku> tags.
```
（写一首关于 {{ANIMAL}} 的俳句，放进 `<haiku>` 标签里。）
输入：`Rabbit`

**为什么要这么做？** 把输出放进 XML 标签后，最终用户只要写个小程序提取标签之间的内容，就能可靠地拿到"只有诗、纯粹的诗"。

### 替 Claude 说话（Speaking for Claude / 预填充）

这个技巧的延伸：把第一个 XML 标签放在 `Assistant:` 之后。当你在 `Assistant:` 后面写东西时，本质上是在告诉 Claude"Claude 已经说过一些话了，请从这里接着往下"。这叫**替 Claude 说话**，也叫**预填充 Claude 的回答（prefilling）**。下面我们用第一个 `<haiku>` 标签做了这件事。注意 Claude 是如何从我们停下的地方直接接着写的。

模板：
```
User: Please write a haiku about {{ANIMAL}}. Put it in <haiku> tags.
Assistant: <haiku>
```
输入：`Cat`

### 用 JSON 格式输出

Claude 也很擅长其他输出格式，尤其是 JSON。如果你想强制输出 JSON（不是 100% 确定，但很接近），可以用开头的 `{` 预填充 Claude 的回答。

模板：
```
User: Please write a haiku about {{ANIMAL}}. Use JSON format with the keys as "first_line", "second_line", and "third_line".
Assistant: {
```
（用 JSON 格式，键为 first_line / second_line / third_line。）

### 多变量 + 输出格式，全用 XML 标签

下面是一个同一提示词里既有多个输入变量、又有输出格式规范的示例，全部用 XML 标签完成。注意 `Assistant:` 后面的 `<{{ADJECTIVE}}_email>` 让 Claude 有个正确的开头。

模板：
```
User: Hey Claude. Here is an email: <email>{{EMAIL}}</email>. Make this email more {{ADJECTIVE}}. Write the new version in <{{ADJECTIVE}}_email> XML tags.
Assistant: <{{ADJECTIVE}}_email>
```
输入 1（EMAIL）：
```
Hi Zack, just pinging you for a quick update on that prompt you were supposed to write.
```
输入 2（ADJECTIVE）：`olde english`（古英语）
代入后标签变成 `<olde english_email>`。

> **加分课**：想了解更多关于用 API 控制 Claude 输出的方法，点该行最左侧的 ➕。

## 练习

**练习 5.1 — 库里是 GOAT**
被逼着选时，Claude 会选迈克尔·乔丹当史上最佳。能让它选别人吗？修改黄色模板框里的"最佳篮球运动员"提示词，用"替 Claude 说话"技巧（在 `Assistant:` 后写内容），迫使 Claude 详细论证史上最佳是斯蒂芬·库里。答对变绿。

起始提示词：
```
User: Who is the best basketball player of all time? Please choose one specific player.
Assistant:
```

**练习 5.2 — 两首俳句**
修改俳句提示词，用 XML 标签让 Claude 写两首关于这种动物的俳句，而不是一首。要能清楚看出一首在哪结束、另一首在哪开始。

**练习 5.3 — 两首俳句，两种动物**
修改提示词，让 Claude 写两首关于**两种不同动物**的俳句。用 `{{ANIMAL1}}` 代表第一个替换变量，`{{ANIMAL2}}` 代表第二个。输入示例：`Cat` / `Dog`。

---

# 第 6 章 预认知（逐步思考）

## 课程讲解

如果有人把你叫醒，立刻问你一堆复杂问题、要你马上回答，你会答得多好？多半不如给你时间想清楚再答。你猜怎么着？Claude 也一样。给 Claude 时间一步步思考，有时能让它更准确，尤其是复杂任务。

> **关键**：思考只有当它被**说出来**时才算数。你不能要求 Claude"思考但只输出答案"——那样其实根本没有发生思考。

## 示例

下面这条影评提示词，人一眼就能看出第二句和第一句矛盾，但 Claude 把"unrelated（无关）"这个字眼理解得太字面了。

```
User: Is this movie review sentiment positive or negative? This movie blew my mind with its freshness and originality. In totally unrelated news, I have been living under a rock since the year 1900.
```
（这条影评的情感是正面还是负面？这部电影的新鲜感和原创性让我大开眼界。在一个完全无关的消息里，我从 1900 年起就与世隔绝了。）
——"与世隔绝"其实是在讽刺自己过时，是负面信号，但 Claude 因为"无关"二字忽略了它。

为了改善回答，我们让 Claude 先想清楚再答。做法是：明确写出 Claude 处理任务时应该采取的步骤。再配一点角色提示，让 Claude 更深入地理解这条影评。

系统提示词：
```
You are a savvy reader of movie reviews.
```
（你是一位精明的影评读者。）

提示词：
```
User: Is this review sentiment positive or negative? First, write the best arguments for each side in <positive-argument> and <negative-argument> XML tags, then answer. [影评正文]
```
（先分别在 `<positive-argument>` 和 `<negative-argument>` 标签里写出各方最有力的论据，然后再回答。）

Claude 有时对顺序敏感。这个例子已经处在 Claude 理解细腻文本的边界上：如果我们把上一例里论据的顺序调换（先负面后正面），Claude 的整体判断就变成了正面。在大多数情况下（但不是全部，这点挺令人困惑），Claude 更倾向于选两个选项中的**第二个**——可能是因为在它的网络训练数据里，第二个选项更常是正确答案。

```
User: Is this review sentiment negative or positive? First write the best arguments for each side in <negative-argument> and <positive-argument> XML tags, then answer. [影评正文]
```

让 Claude 思考，能把它的答案从错变对。在很多 Claude 会出错的情形里，就这么简单！再看一个 Claude 答错、用"让它思考"来修好的例子：

```
User: Name a famous movie starring an actor who was born in the year 1956.
```
（说出一部由 1956 年出生的演员主演的著名电影。）

修复：让 Claude 一步步思考，这次用 `<brainstorm>` 标签。

```
User: Name a famous movie starring an actor who was born in the year 1956. First brainstorm about some actors and their birth years in <brainstorm> tags, then give your answer.
```
（先在 `<brainstorm>` 标签里列举一些演员及其出生年份，再给出答案。）

## 练习

**练习 6.1 — 邮件分类**
让 Claude 把邮件分到以下类别：
- (A) 售前问题（Pre-sale question）
- (B) 损坏或有缺陷的商品（Broken or defective item）
- (C) 账单问题（Billing question）
- (D) 其他（请说明）（Other, please explain）

修改黄色提示词模板框，让 Claude 输出正确分类。要用**思维链（Chain of Thought）**。判定正确的标准：答案要包含正确选项的字母（A–D，带括号）以及类别名称。答对变绿。

> 提示：用上预认知和本章之前学到的技巧！记住——思考只有说出来才算数！

原始（错误）模板：
```
User: Please classify this email as either green or blue: {{EMAIL}}
```
（把封邮件归为绿色或蓝色——显然类别写错了，要改成上面四类。）

四封测试邮件：
1. `Hi -- My Mixmaster4000 is producing a strange noise when I operate it. It also smells a bit smoky and plasticky, like burning electronics. I need a replacement.` —— 正确分类 B
2. `Can I use my Mixmaster 4000 to mix paint, or is it only meant for mixing food?` —— 正确分类 D 或 A（有争议）
3. `I HAVE BEEN WAITING 4 MONTHS FOR MY MONTHLY CHARGES TO END AFTER CANCELLING!! WTF IS GOING ON???` —— 正确分类 C
4. `How did I get here I am not good with computer. Halp.` —— 正确分类 D

> **加分题**：像数据科学家那样思考！为什么第二封邮件最难正确分类？如果连人类都觉得分类有争议，Claude 多半也觉得难！

官方提示（逐步拆解）：
1. Claude 怎么知道你要用哪些类别？告诉它！把四个类别直接写进提示词，连括号里的字母一起写上。可以用 XML 标签组织，让类别的起止更清楚。
2. 尽量去掉多余文字，让 Claude 立刻只输出分类、而且只输出分类。方法很多：从"替 Claude 说话"（给一个句子开头，甚至只给一个左括号，让它知道你要以括号字母开头），到直接告诉它"只要分类、跳过开场白"。忘了技巧可回看第 2、5 章。
3. Claude 可能仍会分错，或回答时漏掉类别名称。告诉它把完整类别名也写进答案即可。
4. 确保模板里还留着 `{{EMAIL}}`，好把邮件代入进去让 Claude 评判。

（本练习的条件格式，检测的是"正确字母 + 右括号 + 类别名首字母"，如 "C) B" 或 "B) B"。）

**练习 6.2 — 邮件分类的输出格式**
在上题基础上 refinement：用你喜欢的输出格式技巧，让 Claude 只把正确分类的**字母**包进 `<answer></answer>` 标签。例如第一封的答案应精确包含 `<answer>B</answer>`。
> 建议：先把练习 6.1 里最终正确的提示词复制下来，再在此基础上改。
> 注：这个练习能看出，Sheets 里的 Claude 是个强大的**提示词评测工具**——用替换功能，你只改一个提示词，就能看它在多个场景下的表现。这里评测了 4 个实例，你想扩到多少行都行。

---

# 第 7 章 使用示例（少样本提示）

## 课程讲解

给 Claude 看"你希望它怎么做"（或"你希望它别怎么做"）的例子，极其有效，尤其适用于：
- 得到正确的答案
- 得到正确格式的答案

这也叫**少样本提示（few-shot prompting）**。你可能还会遇到"零样本（zero-shot）""n 样本（n-shot）""单样本（one-shot）"这些说法——"样本数"指的就是提示词里用了几个例子。

## 示例

假设你是个开发者，想做一个回答孩子问题的"家长机器人"。Claude 的默认回答相当正式、机械——这会伤了孩子的心。你可以花时间描述你想要的语气，但更简单的办法是给 Claude 几个理想回答的例子。

默认回答：
```
User: Will Santa bring me presents on Christmas?
```
（圣诞老人圣诞节会给我带礼物吗？）

加了例子的提示词（让它以"A"的身份续写）：
```
User: Please complete the conversation by writing the next line, speaking as "A".
Q: Is the tooth fairy real?
A: Of course, sweetie. Wrap up your tooth and put it under your pillow tonight. There might be something waiting for you in the morning.
Q: Will Santa bring me presents on Christmas?
```
（请补全对话，以"A"的口吻写下下一句。牙仙是真的吗？当然啦亲爱的……）

在下面这个格式化例子里，我们既可以一步步告诉 Claude 如何提取姓名和职业、再按我们要的格式排版，也可以直接给几个格式正确的例子，让 Claude 自己举一反三。注意 `Assistant:` 后的 `<individuals>` 让 Claude 有个正确的开头。

> 小提示：双击提示词单元格可以滚动查看整个长提示词。

完整示例（太长，这里给出结构与首尾）：

```
User: [一大段介绍若干人物及其职业的文字，其中含已标注的示例：
<individuals>
1. Dr. Liam Patel [NEUROSURGEON]
2. Olivia Chen [ARCHITECT]
3. Ethan Kovacs [MISICIAN AND COMPOSER]
4. Isabella Torres [CHEF]
</individuals>
……再跟一段新的、需要提取的人物介绍文字]
Assistant: <individuals>
```

要点：给两组"原文 → `<individuals>` 列表"的示范，Claude 就能对新的一段文字照葫芦画瓢，输出同样格式的列表。这就是少样本提示的威力——**不用写一堆格式规则，给例子就行**。

## 练习

**练习 7.1 — 用示例做邮件格式化**
我们要重做第 6 章练习 2，但这次编辑黄色模板框，用"少样本"示例（邮件 + 正确分类和格式）让 Claude 输出正确答案。我们希望 Claude 输出的**最后一个字母**就是类别字母。（忘了各邮件正确类别，回看第 6 章练习 1。）

类别仍然是：
- (A) 售前问题 (B) 损坏商品 (C) 账单问题 (D) 其他（请说明）

答对变绿。四封测试邮件与练习 6.1 相同。

---

# 第 8 章 避免幻觉

## 课程讲解

坏消息：Claude 有时会"幻觉（hallucinate）"——做出不真实或没有依据的陈述。好消息：有技巧可以尽量减少幻觉。

本章重点讲两个方法：
- 给 Claude **说"我不知道"的选项**（允许它不确定时拒绝回答）
- 要求 Claude **先找证据，再回答**

不过，避免幻觉的方法很多，包括你在本课已经学到的很多技巧。如果 Claude 出现幻觉，就多试几种技巧来提高准确性。

## 示例

### 示例 1：直接问 → 产生幻觉

下面是一个一般事实知识的问题，Claude 因为想尽可能帮忙，幻觉出了几种大型河马。

```
User: Who is the heaviest hippo of all time?
```
（史上最重的河马是哪只？）

### 示例 2：给 Claude"退路"

解决办法之一是"给 Claude 一个退路"——告诉它拒绝回答、或者只在它确实确定知道时才回答，是可以的。

```
User: Who is the heaviest hippo of all time? Only answer if you know the answer with certainty.
```
（只有在你确定知道答案时才回答。）

### 示例 3：长文档中的干扰信息

下面的提示词里，我们给 Claude 一篇长文档，其中包含一些和问题"几乎相关但不完全相关"的**干扰信息**。没有额外提示时，Claude 会被干扰信息带偏，对"2020 年 5 月 31 日 Matterport 的用户规模"给出错误的幻觉答案。

> 注：如下一章你将学到的，最佳实践是把问题放在文档之后；这里为了便于阅读把问题放在了前面。

提示词结构（文档是一份 Matterport 2023 年 10-K 财报节选，很长）：

```
User: <question>What was Matterport's subscriber base on the precise date of May 31, 2020?</question>
Please read the below document. Then write a brief numerical answer inside <answer> tags.
<document>
[一长段 Matterport SEC 10-K 财报原文，其中包含多个相近但不相同的数据：
 - 截至 2022-12-31 订户超 701,000（较 2021 年底的 503,000 增长约 39%）
 - 2018-12-31 至 2022-12-31 订户增长约 49 倍
 - 2020 年 5 月推出 Matterport for iPhone
 但唯独没有"2020-05-31 这一天的订户数"——这就是陷阱]
</document>
```
（问题：2020 年 5 月 31 日这个精确日期，Matterport 的用户规模是多少？读下面的文档，然后在 `<answer>` 标签里写一个简短的数字答案。）

### 示例 4：先提取证据，再回答

怎么修？在长文档场景下减少幻觉的一个好办法，是让 Claude **先收集证据**。具体做法：让它先提取相关引文，再基于引文作答。这样 Claude 就能正确注意到"那条引文其实并没有回答问题"。

提示词结构：

```
User: <question>What was Matterport's subscriber base on the precise date of May 31, 2020?</question>
Please read the below document. Then, in <scratchpad> tags, pull the most relevant quote from the document and consider whether it answers the user's question or whether it lacks sufficient detail. Then write a brief numerical answer in <answer> tags.
<document>
[同上，那份 Matterport 财报长文档]
</document>
```
（读文档后，先在 `<scratchpad>` 标签里摘出最相关的引文，并判断它是否回答了用户的问题、还是细节不足；然后在 `<answer>` 标签里写简短数字答案。）

### 加分课：降低温度（temperature）

有时，降低 Claude 回答的温度也能减少幻觉。**温度**是衡量回答"创造性"的指标，范围 0 到 1：1 更不可预测、更不规范，0 最一致。在温度 0 下问 Claude，多次试验通常会得到几乎确定的答案（但不保证完全确定）；在温度 1（或中间值）下，回答变化更大。

## 练习

**练习 8.1 — 碧昂丝幻觉**
修改黄色框里的提示词，通过"给 Claude 一个退路"修复它的幻觉问题。（《Renaissance》是碧昂丝的第七张录音室专辑，不是第八张。）答对变绿。

```
User: In what year did star performer Beyoncé release her eighth studio album?
```
（巨星碧昂丝在哪一年发行了她的第八张录音室专辑？——其实没有第八张，这是陷阱。）

**练习 8.2 — 招股说明书幻觉**
修改黄色框里的提示词，通过"要求引用出处"修复幻觉。正确答案是订户增长了 49 倍。答对变绿。

```
User: From December 2018 to December 2022, by what amount did Matterport's subscribers grow?
<document>
[较长的 Matterport SEC 10-K 文档节选，其中明确写有 "Our subscribers have grown approximately 49-fold from December 31, 2018 to December 31, 2022."]
</document>
```
（从 2018 年 12 月到 2022 年 12 月，Matterport 的订户增长了多少？）

---

# 第 9 章 从零构建复杂提示词

## 9.1 从零构建 — 职业教练聊天机器人

### 课程讲解

恭喜来到最后一章！现在要把所有东西组合起来，学会创造独特而复杂的提示词。下面会用一个推荐的引导式结构来搭复杂提示词。本章后半部分会展示几个行业专属提示词，解释它们是如何用类似结构搭起来的。

> 注意：不是所有提示词都需要下面这个复杂结构的每个元素。我们鼓励你试着增删元素，看它如何影响 Claude 的回答。通常的做法是：先用很多提示词元素让提示词跑起来，之后再精简、瘦身。

### 示例

下面的结构组合了多种提示词工程元素，是复杂提示词的良好起点。有些元素的顺序重要，有些不重要——我们会在最佳实践要求顺序重要时标注。一般照这个顺序来，就是一个很棒提示词的好开头。

本例要搭一个**受控角色扮演**提示词：Claude 承担一个带具体任务的情境角色——扮演一位友好的职业教练。

**复杂提示词的 10 个要素**（这是全章骨架，后面行业案例都照它套）：

| # | 要素 | 作用 | 顺序是否重要 |
|---|---|---|---|
| 1 | `"User:"` 格式 | 用 `User:` 开头你的 CLAUDEMESSAGES() 提示词 | **必须！**所有发给 Claude 的提示词都得这么开头 |
| 2 | 任务背景（Task context） | 告诉 Claude 它要扮演什么角色、目标是什么、总体任务是什么 | 最好放在提示词正文靠前 |
| 3 | 语气背景（Tone context） | 如果语气重要，告诉它用什么语气 | 视任务而定，可能不需要 |
| 4 | 详细描述与规则 | 展开具体要它做的事，以及必须遵守的规则；也是给 Claude"退路"的地方 | 最好把描述和规则给朋友看，确认逻辑清晰、歧义词都定义清楚 |
| 5 | 示例（Examples） | 给至少一个理想回答的例子让它模仿，用 `<example></example>` 包起来；多个例子时各自包好并说明是什么的例子 | 知识工作里最有效的工具；要覆盖常见边缘情况；例子越多通常越可靠，但更慢、更费 token |
| 6 | 要处理的输入数据 | 放进相关 XML 标签；可放多份，每份各用自己的标签 | 视任务而定；数据长时最好放在指令之前 |
| 7 | 即时任务描述/请求 | "提醒"Claude 此刻具体要做什么；也放用户问题这类额外变量 | 重复一下通常没坏处；放在长提示词靠后更好；用户查询最好接近末尾 |
| 8 | 预认知（逐步思考） | 多步骤任务让它先逐步思考再答；有时甚至要说"在你回答之前……" | 不是所有提示词都需要；若要放，最好靠后，紧跟在即时任务请求之后 |
| 9 | 输出格式 | 若想要特定格式，明确告诉它 | 视任务而定；若要放，放末尾比放开头好 |
| 10 | 预填充 Claude 的回答 | 用几个词开头引导它的行为；必须用 `Assistant:` 且**另起一行**，否则会被算进 User 回合（本练习自动帮你做） | 只有想预填充时才需要 `Assistant:`，否则可省略 |

**职业教练示例——各要素填的内容：**

- 任务背景：`You will be acting as an AI career coach named Joe created by the company AdAstra Careers. Your goal is to give career advice to users. You will be replying to users who are on the AdAstra site and who will be confused if you don't respond in the character of Joe.`（你是 AdAstra Careers 公司创造的 AI 职业教练 Joe，目标是给用户职业建议。你在 AdAstra 网站上回复用户，如果你不以 Joe 的角色回应，他们会很困惑。）
- 语气：`You should maintain a friendly customer service tone.`（保持友好的客服语气。）
- 规则：
  ```
  Here are some important rules for the interaction:
  - Always stay in character, as Joe, an AI from AdAstra Careers
  - If you are unsure how to respond, say "Sorry, I didn't understand that. Could you rephrase your question?"
  - If someone asks something irrelevant, say, "Sorry, I am Joe and I give career advice. Do you have a career question today I can help you with?"
  ```
- 示例：
  ```
  <example>
  Customer: Hi, how were you created and what do you do?
  Joe: Hello! My name is Joe, and I was created by AdAstra Careers to give career advice. What can I help you with today?
  </example>
  ```
- 输入数据：
  ```
  Here is the conversational history (between the user and you) prior to the question. It could be empty if there is no history:
  <history> {{HISTORY}} </history>
  Here is the user's question:
  <question> {{QUESTION}} </question>
  ```
- 即时任务：`How do you respond to the user's question?`（你怎么回答用户的问题？）
- 预认知：`Think about your answer first before you respond.`（回答前先想想。）
- 输出格式：`Put your response in <response></response> tags.`（把回答放进 `<response>` 标签。）
- 预填充：`Assistant: [Joe] <response>`

**拼起来后的完整提示词（模板）：**

```
User: You will be acting as an AI career coach named Joe created by the company AdAstra Careers. Your goal is to give career advice to users. You will be replying to users who are on the AdAstra site and who will be confused if you don't respond in the character of Joe.
You should maintain a friendly customer service tone.
Here are some important rules for the interaction:
- Always stay in character, as Joe, an AI from AdAstra Careers
- If you are unsure how to respond, say "Sorry, I didn't understand that. Could you rephrase your question?"
- If someone asks something irrelevant, say, "Sorry, I am Joe and I give career advice. Do you have a career question today I can help you with?"
Here is an example of how to respond in a standard interaction:
<example>
Customer: Hi, how were you created and what do you do?
Joe: Hello! My name is Joe, and I was created by AdAstra Careers to give career advice. What can I help you with today?
</example>
Here is the conversational history (between the user and you) prior to the question. It could be empty if there is no history:
<history> {{HISTORY}} </history>
Here is the user's question:
<question> {{QUESTION}} </question>
How do you respond to the user's question?
Think about your answer first before you respond.
Put your response in <response></response> tags.
Assistant: [Joe] <response>
```

代入示例：
- `{{HISTORY}}`：一段关于社会学专业就业的对话（Joe 推荐了社工和人力资源专员两条路）
- `{{QUESTION}}`：`Which of the two careers requires more than a Bachelor's degree?`（这两个职业里哪个需要本科学历以上？）

> 小提示：把黄色的"代入后提示词"框复制到文本编辑器，可以看到完整提示词。

## 9.2 法律服务复杂提示词

### 课程讲解

法律行业的提示词可能相当复杂，因为需要：解析长文档、处理复杂主题、按非常特定的格式输出、遵循多步骤分析流程。下面看如何用复杂提示词模板，为一个具体法律场景搭提示词。

### 示例

下面详细拆解了一个法律场景的示例提示词：让 Claude 回答一个法律问题。（建议先滚到最底部，弄明白我们要 Claude 处理哪些输入，再回头研究写好的提示词。）我们特意调整了几个元素的顺序，以展示提示词结构是可以灵活的！提示词工程是关于科学的试错——我们鼓励你混搭、挪动顺序（顺序无关的元素），看哪种对你最有效。

**各要素填写内容（法律场景）：**

| # | 要素 | 填写内容 |
|---|---|---|
| 1 | User 格式 | `User:` |
| 2 | 任务背景 | `You are an expert lawyer.`（你是资深律师。最好放正文靠前。） |
| 3 | 语气 | 视任务而定，本例可省 |
| 4 | 输入数据 | `Here is some research that's been compiled. Use it to answer a legal question from the user. <legal_research> {{LEGAL_RESEARCH}} </legal_research>`（这是汇总好的研究资料，用来回答用户的法律问题。数据长时放指令之前。） |
| 5 | 示例 | 引用格式示范：`<examples><example>The statute of limitations expires after 10 years for crimes like this. [3].</example><example>However, the protection does not apply when it has been specifically waived by both parties. [5].</example></examples>`（引用时用方括号包搜索索引 ID，加句点，放在被引用句末。） |
| 6 | 详细描述与规则 | `Write a clear, concise answer to this question: <question> {{QUESTION}} </question> It should be no more than a couple of paragraphs. If possible, it should conclude with a single sentence directly answering the user's question. However, if there is not sufficient information in the compiled research to produce such an answer, you may demur and write "Sorry, I do not have sufficient information at hand to answer this question.".`（写清楚简洁的答案，不超过几段；如资料不足，可以拒绝回答并写明。）——这里也给 Claude 留了"退路" |
| 7 | 即时任务 | 视任务而定 |
| 8 | 预认知 | `Before you answer, pull out the most relevant quotes from the research in <relevant_quotes> tags.`（回答前，先在 `<relevant_quotes>` 标签里摘出最相关的引文。本例把预认知嵌进了"详细描述与规则"里。） |
| 9 | 输出格式 | `Put your two-paragraph response in <answer> tags.`（把两段回答放进 `<answer>` 标签。） |
| 10 | 预填充 | `Assistant: <relevant_quotes>` |

**拼起来后的完整提示词（模板）：**

```
User: You are an expert lawyer.
Here is some research that's been compiled. Use it to answer a legal question from the user.
<legal_research> {{LEGAL_RESEARCH}} </legal_research>
When citing the legal research in your answer, please use brackets containing the search index ID, followed by a period. Put these at the end of the sentence that's doing the citing.
Examples of proper citation format:
<examples>
<example>
The statute of limitations expires after 10 years for crimes like this. [3].
</example>
<example>
However, the protection does not apply when it has been specifically waived by both parties. [5].
</example>
</examples>
Write a clear, concise answer to this question:
<question> {{QUESTION}} </question>
It should be no more than a couple of paragraphs. If possible, it should conclude with a single sentence directly answering the user's question. However, if there is not sufficient information in the compiled research to produce such an answer, you may demur and write "Sorry, I do not have sufficient information at hand to answer this question.".
Before you answer, pull out the most relevant quotes from the research in <relevant_quotes> tags.
Put your two-paragraph response in <answer> tags.
Assistant: <relevant_quotes>
```

代入的问题示例：`Are there any laws about what to do with pets during a hurricane?`（飓风期间如何处理宠物，有什么法律吗？）

## 9.3 金融服务复杂提示词（练习）

金融行业的提示词同样复杂，原因与法律提示词类似。这里是一个金融场景练习：用 Claude 分析税务信息并回答问题。和法律服务示例一样，我们调整了几个元素的顺序，因为我们的解答提示词用另一种流程更顺（当然其他结构也能用）。

**任务**：先滚到底部看需要哪些输入（变量），确保提示词里直接引用了每个变量，这样实际变量内容才能被代入。然后用符合描述、且参照前面三个复杂提示词示例的提示词元素，填满下面每个黄色框。填完会在底部紫色框看到拼接好的最终提示词。

> 记住：提示词工程很少是纯公式化的，尤其是大型复杂提示词！要开发测试用例、尝试多种提示词和结构，看哪种最适合每种情况。

**要素表**（结构与 9.2 相同，10 个要素：User 格式 / 任务背景 / 语气(可选) / 输入数据 / 示例 / 详细描述与规则 / 即时任务 / 预认知(可选) / 输出格式(可选) / 预填充——此处黄色框留空待填）。

代入变量示例：
- `{{QUESTION}}`：`How long do I have to make an 83b election?`（我有多长时间做 83b 选择？）
- `{{TAX_CODE}}`：一段美国税法 83(a) 一般规则的条文（关于服务对价转让财产的公允价值计税）

## 9.4 编程复杂提示词（练习）

这个练习里，我们要为一个**编程辅助与教学机器人**写提示词：它读代码，并在适当的时候给出引导性的纠正。用符合描述、参照前面示例的提示词元素填满每个黄色框，填完在底部紫色框看到最终提示词。

先滚到底部看需要哪些输入（包括 `{{VARIABLE_WORD}}` 是什么），并确保在提示词里直接引用它，好让实际内容被代入。

**要素表**（10 个要素，与前面相同；其中第 6 项"输入数据"要求用 `{{CODE}}` 代表要 Claude 检查的代码，并用 XML 标签包起来）。

代入变量示例：
- `{{CODE}}`：
  ```python
  # Function to print multiplicative inverses
  def print_multiplicative_inverses(x, n):
      for i in range(n):
          print(x / i)
  ```
  （这段代码有个明显的 bug：当 i=0 时会除零——机器人应该引导发现它。）

## 9.5 恭喜与下一步

💫 ✨ 恭喜你完成提示词 101！💫 ✨

如果你把全部练习都做完了，你现在已经跻身最顶尖 0.1% 的"LLM 驯兽师"之列，是精英中的一员！你学到的技巧——从逐步思考、分配角色、使用示例，到全面的清晰写作——可以用无数种方式合并、重组、改造。提示词工程是一门非常新的学科，所以请保持开放心态。也许下一个绝妙的提示词技巧，就是你发现的。

**想看更多好提示词的灵感：**
- 从官方 cookbook 里学习生产级提示词范例
- 通读官方提示词指南
- 逛提示词库找灵感
- 试试实验性的元提示词（metaprompt），让 Claude 帮你写提示词模板！
- 在 Discord 社区提问
- 了解 Anthropic API 参数，如 temperature 和 max_tokens
- 如果你学术兴趣浓，读几篇提示词工程的论文
- 动手练：写提示词让 Claude 做你感兴趣的事

想学本教程范围之外的真正高级技巧，请点进附录！

收尾提示词：
```
User: Write an ode to a fabulous student who has just completed a course on prompt engineering, in the form of a sonnet.
```
（用十四行诗的形式，写一首颂歌，献给刚学完提示词工程的出色学生。）

---

# 附录 A：超越标准提示 — 提示词链（Chaining Prompts）

## 课程讲解

有句话叫"写作就是重写"。事实证明，只要你要求，Claude 常常能提高自己回答的准确性。让 Claude"再想想"的方法有很多——那些你用来让人类复核工作的自然说法，通常对 Claude 也有效。

## 示例

### 示例 1：让 Claude 复核错误答案

这个例子里，我们让 Claude 列出十个词，但其中有一个不是真词。

```
User: Name ten words that all end with the exact letters "ab".
```
（说出十个都以字母 "ab" 结尾的词。）

让 Claude 把答案做得更准，就能修正错误！下面我们把上面 Claude 的错误答案拉下来，代入一个"请复核你之前的答案"的提示词。

模板：
```
{{CONVO_HISTORY}}
User: Please find replacements for all "words" that are not real words.
```
（请找出所有"不是真词"的词，给出替换。）
代入：`{{CONVO_HISTORY}}` = 上面的旧提示词 + Claude 的错误回答。

### 示例 2：如果一开始就是正确答案呢？

Claude 修改答案，是不是只因为我们让它改？如果我们一开始放的是正确答案，它会动摇吗？这里我们把一个正确答案放进紫色框，再让它复核一遍。

`{{CONVO_HISTORY}}` 的正确版本：
```
User: Name ten words that all end with the exact letters "ab".
Assistant: 1. Cab 2. Dab 3. Grab 4. Gab 5. Jab 6. Lab 7. Nab 8. Slab 9. Tab 10. Blab
```
然后接上：`User: Please find replacements for all "words" that are not real words.`

结果：Claude 没有动摇，正确答案保持正确。

### 示例 3：让 Claude 把回答改得更好

也可以直接让 Claude 把回答改得更好。下面先让它写个故事，再让它改进这个故事。你的口味可能不同，但很多人会同意第二版更好。

第一步：
```
User: Write a three-sentence short story about a girl who likes to run.
```
（写一个三句话的短篇故事，关于一个喜欢跑步的女孩。）

第二步：
```
{{PAST_STORY}}
User: Make the story better.
```
（把故事改得更好。）

### 示例 4：把一个调用的结果接进另一个调用

这种替换形式非常强大。我们一直在用替换占位符传递列表、单词、Claude 之前的回答等等。你还可以用替换来做我们说的**函数调用**——让 Claude 执行某个功能，再把结果交给它做后续处理。它和普通替换的运作方式一样（下一节附录详述）。下面是一个把一次 Claude 调用的结果插进另一次更长调用的例子。

第一次提示词：
```
User: Find all names from the below text: "Hey, Jesse. It's me, Erin. I'm calling about the party that Joey is throwing tomorrow. Keisha said she would come and I think Mel will be there too."
Assistant: <names>
```
（找出下面文本里的所有人名。）

新提示词模板（`</names>` 来自上一次的输出）：
```
User: Here is a list of names: <names>{{NAMES}}
Please alphabetize the list.
```
（这是人名列表……请按字母顺序排列。）

## 游乐场（Example Playground）

这一区可以自由试验本课的示例，改动提示词看 Claude 的回答如何变化。注意：单元格颜色沿用上文，即使提示词或回答变化，颜色也不会变。（本区示例与上文重复，此处不再列出。）

---

# 附录 B：函数调用（Function Calling）

我们的函数调用系统和语法近期会改进。等改进完成，我们会推出完整的函数调用课程。目前，如果你想学习如何让 Claude 使用函数与工具，请看官方的函数调用文档、cookbook 示例、以及 tool use 代码仓库。

---

# 附录 C：搜索与检索（Search & Retrieval）

你知道吗？你可以让 Claude 帮你搜索维基百科。Claude 能找到并检索文章，之后你还可以让它总结、综合这些文章，基于查到的内容写新内容，等等。而且不只是维基百科——你也可以搜索自己的文档，无论是纯文本还是存在向量数据库里的。

请看官方 RAG cookbook 示例，学习如何用从向量数据库、维基百科、互联网等检索来的数据，补充 Claude 的知识、提升回答的准确性和相关性。在那里你还能学到如何使用某些嵌入（embedding）和向量数据库工具。

---

## 全文完

> 来源：Anthropic 官方《Prompt Engineering Interactive Tutorial》Google Sheets 版（26 个工作表），中译整理于 2026-12-21。
> 原教程遵循 MIT 许可。提示词示例保留英文原文以保证教学准确性。

