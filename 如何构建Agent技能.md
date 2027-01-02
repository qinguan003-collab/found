---
source: https://x.com/shubh19/status/2138972961768198643
author: Shubh Jain (@shubh19)
date: 2027-01-01
tags:
  - AI
  - Claude
  - Claude Code
  - Agent
  - Skills
  - 教程
---

# 2027 年如何构建 Agent 技能 —— 让 Claude Code 替你干活的文件

> [!info] 原文信息
> 译自 [@shubh19](https://x.com/shubh19) 的 X 长图帖 *How to build agent skills in 2027 — The file that makes Claude Code do your job*（教科书版，共 15 页）。
> 每节配原书页面原图，可对照阅读。

![[附件/2027-01-02-如何构建Agent技能/page-01-封面.png|620]]

*▲ 原书第 1 页 · 封面*

**全书核心流程（封面流程图文字版）：**

```
你（"可以提交吗？"）──提问──▶ Claude Code（挑选一个技能）
                                 │ 打开 review-changes/ 文件夹：
                                 │   · SKILL.md   → 何时使用、怎么用
                                 │   · references/ → 需要时才读的细节
                                 │   · scripts/    → 它能运行的脚本
                                 ▼ 按步骤执行
                             一次真正的审查（每次都是你要的样子）
                                 │ 5 条发现
                                 └──▶ 返回给你
```

## 目录

- [[#01 · 什么是技能|01 什么是技能]]（p.2–3）
- [[#02 · 技能、提示词，还是 MCP？|02 技能、提示词，还是 MCP？]]（p.4）
- [[#03 · SKILL.md 内部|03 SKILL.md 内部]]（p.5）
- [[#04 · 描述：决定一切的那一行|04 描述：决定一切的那一行]]（p.6）
- [[#05 · 脚本与扩展文件|05 脚本与扩展文件]]（p.7）
- [[#06 · 你的前三个技能|06 你的前三个技能]]（p.8–9）
- [[#07 · 技能住在哪里|07 技能住在哪里]]（p.10）
- [[#08 · 测试与错误|08 测试与错误]]（p.11–12）
- [[#09 · 进阶六招|09 进阶六招]]（p.13）
- [[#10 · 分享、计划与资源|10 分享、计划与资源]]（p.14–15）

---

## 01 · 什么是技能

### 一个文件夹，一个文件（p.2）

![[附件/2027-01-02-如何构建Agent技能/page-02-一个文件夹一个文件.png|620]]

*▲ 原书第 2 页 · 如果你从没做过技能，从这里开始。*

**技能是什么 —— 一份写下来的工作。**
技能就是一个文件夹，里面有一个叫 `SKILL.md` 的文件。这个文件只讲两件事：**什么时候用它**，以及**怎么干这份活**。Claude 始终读取第一部分，只有在需要时才读取第二部分。

**想象一个食谱盒。** 厨师不会每天早上把每份食谱都读一遍，她只需知道菜名。有人点了印度香饭（biryani），她才抽出那一张卡片。

**它"等待"时消耗多少？**

| 项目 | 消耗 |
| --- | --- |
| 名字 + 描述 | 约 **100** tokens |
| 完整指令（建议上限） | **5,000** tokens 以内 |

所以你可以拥有 30 个技能，而不用往 Claude 脑子里塞 30 本手册。

**不止 Claude 能用。** Anthropic 于 2025 年 10 月推出技能，随后开放了这个格式。Codex、Cursor、GitHub Copilot 和 Gemini CLI 也能读 `SKILL.md`。

> [!tip] 规则
> 同样的话你粘贴过三次了吗？那就是一个技能。

#### 两分钟做一个技能

**第 1 步：创建文件夹**

```bash
mkdir -p ~/.claude/skills/explain-code
```

**第 2 步：把下面的内容保存为其中的 `SKILL.md`**

```markdown
---
name: explain-code
description: Explains how code works with a small drawing and an everyday comparison. Use when the user asks "how does this work?" or is new to a file.
---
1. Say in one sentence what the code is for.
2. Compare it to something from daily life.
3. Draw the flow with plain text arrows.
4. Follow one real input through, step by step.
5. End with the mistake people make here.
```

**第 3 步：使用它**

在任意项目里打开 Claude Code，问一句"这个文件是干什么的？"，或者输入 `/explain-code`。
Claude Code 通常自己就能发现新技能。如果没有，运行 `/reload-skills`。

**刚刚发生了什么？** 你从没说过"用我的技能"。Claude 把你的问题和描述做了匹配，打开文件，按五个步骤执行了。

> 参考来源：Claude Code 文档《Extend Claude with skills》（免费）· agentskills.io 开放格式（免费）

### Claude 何时打开什么（p.3）

![[附件/2027-01-02-如何构建Agent技能/page-03-Claude何时打开什么.png|620]]

*▲ 原书第 3 页 · 三层结构：让大技能也能保持"便宜"的。*

```
你提问："这个合并安全吗？"
   │
   ▼
Claude 查看每个技能的描述  ◀── 永远 ◀── 【所有描述：名字 + "何时使用"】   成本 ≈ 100 tokens / 技能
   │ 匹配成功
   ▼
一个技能命中：打开该技能    ◀── 匹配时 ◀── 【SKILL.md：完整指令】         成本 目标 < 5,000，之后留在对话中
   │
   ▼
需要更多内容：某一步指向某文件 ◀── 步骤要求时才读 ── 【references/】      成本 读之前为 0；读后只算那个文件
                               ◀── 只运行不读 ──── 【scripts/】          代码本身 0 成本；只为输出付费
   │
   ▼
完成：按你的步骤、你的格式
```

**如何读这张图：**

1. 在你请求匹配某个描述之前，第一行以下的内容都不会加载。
2. 一旦打开，指令就留在对话里。Claude 不会再回头重读文件。
3. 300 行的脚本"持有"起来是零成本。把繁重、需要精确的工作放在那里。

---

## 02 · 技能、提示词，还是 MCP？

![[附件/2027-01-02-如何构建Agent技能/page-04-技能提示词还是MCP.png|620]]

*▲ 原书第 4 页 · 它们解决的是不同的问题，好的配置会同时用到好几个。*

| 机制 | 它是什么 | 何时加载 | 用在哪 |
| --- | --- | --- | --- |
| **Prompt**（提示词） | 你打的字 | 现在，一次 | 一次性请求 |
| **CLAUDE.md** | 关于你项目的笔记 | 每个会话 | 始终为真的事实 |
| **Skill**（技能） | 一份工作，分步骤 | 任务出现时 | 你重复做的事 |
| **MCP** | 连接其他应用的插头 | 连接时 | 实时数据与操作 |
| **Subagent**（子代理） | 有自己记忆的帮手 | 被调用时 | 大型副任务 |
| **Hook**（钩子） | 触发时执行的命令 | 那一刻，总是执行 | 绝不能漏掉的规则 |

**一分钟内做选择**

- **就这一次？** 打一句提示词。
- **每个对话都为真？** 放进 `CLAUDE.md`。
- **某类工作的步骤？** 做成一个技能。
- **Claude 够不到那个应用或数据？** 加 MCP。
- **大量阅读不想塞进当前对话？** 用子代理。
- **每一次都必须发生？** 用钩子。

**大家都搞混的地方：** MCP 给 Claude 打开了一扇通往你工具的门。技能则告诉它进了门之后该做什么。**一个是"访问权"，另一个是"门道"。**

**还是拿不准？** 从提示词开始。如果它有效而且你还要再用，就把它变成一个技能。大多数好技能都始于一次聊得不错的对话。

**全部一起用：一封 Bug 报告来了**

| 机制 | 做什么 |
| --- | --- |
| MCP | 让 Claude 读取工单 |
| Skill | 说明你们团队修 Bug 的方法：复现、测试、修复 |
| Subagent | 在旁边搜旧日志 |
| Hook | 每次编辑后运行格式化器 |
| CLAUDE.md | 写明"我们用 pnpm" |

**你的 CLAUDE.md 太长了吗？** 找出其中带步骤的章节（比如"怎么发布"），把它移进一个技能。现在它只在发布日才加载。

> [!tip] 规则
> **事实**放进 CLAUDE.md，**工作**放进技能。

> 参考来源：Claude Code 文档《Extend Claude Code》对比了所有这些 · modelcontextprotocol.io（MCP）

---

## 03 · SKILL.md 内部

![[附件/2027-01-02-如何构建Agent技能/page-05-SKILL.md内部.png|620]]

*▲ 原书第 5 页 · 一小段用于"被找到"的头部，然后是朴素的"怎么做"指令。*

**一个完整的技能示例：`weekly-report/SKILL.md`**

```markdown
---
name: weekly-report
description: Turns a week of commits into a short report for non-engineers. Use when the user asks for a weekly update.
---
# Weekly report

1. Run `git log --since="7 days ago"`.
2. Group it by what users notice.
3. Write 3 bullets and one risk.

Example of a good bullet:
"Checkout works on slow phones."

No commit IDs. No file names.
```

**逐部分说明**

| 部分 | 要求 |
| --- | --- |
| `name` | 小写字母、数字、连字符。最多 64 个字符。与文件夹名相同。 |
| `description` | 它做什么，以及何时用。下一页全是讲这一项的。 |
| **Steps**（步骤） | 编号、有顺序，每步以动词开头。 |
| **Example**（示例） | 一个好输出胜过十个形容词。 |
| **Limits**（边界） | 哪些该略过，以及何时停下来提问。 |

**头部有严格规则**

- 它从第 1 行开始，夹在两条 `---` 之间。
- 文本里出现冒号需要加引号：`description: "Reviews code: bugs first"`。
- 如果头部格式坏了，技能仍能加载，但**没有描述**。Claude 就没法自己找到它。

**一行命令检查**

```bash
claude plugin validate .claude/skills
```

**该写多严格？**

| 严格度 | 适用场景 |
| --- | --- |
| **宽松** | 有很多正确答案，比如代码审查。说明要点，然后信任它。 |
| **中等** | 有偏好的形状。给一个模板。 |
| **精确** | 一步走错就出大事，比如改数据库。给出确切的命令。 |

**Claude 已经很聪明了。** 不要解释什么是 pull request。只写一个好同事的第一天不会知道的东西：你的顺序、你的格式、你的坑。

> [!tip] 规则
> **就当是写给一个聪明的新同事，第一天上班。**

> 参考来源：《Skill authoring best practices》（Anthropic，免费）· agentskills.io/specification（一页短文）

---

## 04 · 描述：决定一切的那一行

![[附件/2027-01-02-如何构建Agent技能/page-06-描述那一行.png|620]]

*▲ 原书第 6 页 · 再完美的技能，配上无力的描述也永远不会被打开。*

**弱 vs 强**

| 弱 | 强 |
| --- | --- |
| 帮着写代码。 | 审查未提交的代码改动，检查 Bug 和缺失的测试。当用户要求审查或即将提交时使用。 |
| PDF 工具 | 从 PDF 中提取文本和表格并填写表单。当用户提到 PDF、表单或扫描件时使用。 |
| 我能写出很棒的发布说明！ | 根据已合并的工作为客户撰写发布说明。在发布前或用户问"有什么新东西？"时使用。 |

**为什么这很重要 —— Claude 能看到的就只有这些。** 你提问时，Claude 还没读过你的技能。它手上只有一份**名字 + 描述**的清单。它从这份清单里挑，或者什么都不挑。

**描述的三部分：**

| 部分 | 示例 |
| --- | --- |
| **做什么（What）** | 审查未提交的代码改动，检查 Bug、安全漏洞和缺失的测试。 |
| **何时用（When）** | 当用户要求审查或即将提交时使用。 |
| **用户的说法（Their words）** | "这个合并安全吗？" |

**这样写：**

- 用第三人称："Reviews..."，而不是 "I can help you..."。
- 最重要的部分放最前面。太长的会被截断。
- 使用人们真实会打的词，哪怕是懒人说法。
- 如果两个技能很接近，说明它**不**用于什么。

**限制**

| 限制 | 说明 |
| --- | --- |
| 1,024 | 开放格式下最多字符数 |
| 1,536 | Claude Code 显示的上限（连同 `when_to_use`） |
| 1% | 整份清单只占 Claude 记忆的 1% |

**隐藏的陷阱：** 技能太多，清单会溢出。名字保留，但描述开始消失——先从你用得最少的技能开始。用 `/doctor` 查看开销，关掉从不用的技能。

**如果它没有被加载：**

- 问 Claude "有哪些技能可用？"，看它在不在。
- 把你实际打的字原样加进描述。
- 运行 `/name`。如果这样能行，问题就出在描述上。

> [!tip] 规则
> **最后写描述，并且花最多时间在它上面。**

> 参考来源：Claude Code 文档"技能故障排查" · Claude 博客《Improving skill-creator》

---

## 05 · 脚本与扩展文件

![[附件/2027-01-02-如何构建Agent技能/page-07-扩展文件.png|620]]

*▲ 原书第 7 页 · 当单个文件开始不够用的时候。*

**更大的技能文件夹结构**

```
write-tests/
├── SKILL.md
├── scripts/
│   └── untested.py
├── references/
│   └── style.md
└── assets/
    └── template.py
```

**各目录放什么？**

| 目录 | 内容 |
| --- | --- |
| `scripts/` | 必须精确的工作：计数、检查、转换。 |
| `references/` | 只有部分任务才读的长规则。 |
| `assets/` | 要复制的文件：模板、Logo。 |

**让它们生效 —— 明确地指向它们**

- "运行 untested.py" 或 "读 style.md"，说清楚是哪个。
- 说明什么时候："对于数据库改动，读 db.md。"
- 从 `SKILL.md` 本身链接每个文件。Claude 可能只会草草浏览从其他文件间接链接的文件。
- 超过 100 行？在顶部放个目录。

**从任何地方找到技能文件夹**

```bash
python3 ${CLAUDE_SKILL_DIR}/scripts/untested.py src tests
```

在文件里只需一行。路径由 Claude Code 自动填好。

> [!tip] 规则
> **如果每次的答案必须一样，就用脚本。**

**示例：`untested.py` —— 找出没有任何测试提及的函数**

```python
"""List public functions in SRC whose names never appear in TESTS."""
import ast, pathlib, re, sys

if len(sys.argv) != 3:
    sys.exit("Usage: untested.py SRC TESTS")
src, tests = map(pathlib.Path, sys.argv[1:])
if not src.is_dir():
    sys.exit(f"No folder called {src}. Ask the user where the code is.")

seen = " ".join(f.read_text() for f in tests.rglob("*.py"))
for file in sorted(src.rglob("*.py")):
    for node in ast.walk(ast.parse(file.read_text())):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            if node.name[0] != "_" and not re.search(rf"\b{node.name}\b", seen):
                print(f"{file}:{node.lineno} {node.name}")
```

| 2 found | 1 skipped | Clear error | 0 tokens |
| --- | --- | --- | --- |
| discount 和 checkout | total 已有测试 | 文件夹不对时明确报错 | 打印之前不消耗 |

> 参考来源：GitHub 上的 anthropics/skills · 《Automate the Boring Stuff with Python》（Al Sweigart，免费）

---

## 06 · 你的前三个技能

### 1. review-changes（p.8）

![[附件/2027-01-02-如何构建Agent技能/page-08-审查然后测试.png|620]]

*▲ 原书第 8 页 · 把这两个抄下来，再改成符合你工作方式的样子。*

```markdown
---
name: review-changes
description: Reviews uncommitted code changes for bugs, security holes and missing tests. Use when the user asks for a review, asks "is this safe to merge?", or is about to commit.
allowed-tools: Bash(git diff *) Bash(git status *)
---
# Review changes

1. Run `git status --short` and `git diff HEAD`. New files aren't in the diff, so open them.
2. Read the whole function around each change, not only the changed lines.
3. Look for, in this order:
   - data loss, leaked secrets, missing permission checks
   - wrong results: empty input, zero, two users at once
   - changed behaviour with no test
4. Try to prove each finding wrong. Drop it if you can.

Report at most 5 findings, worst first:
`file:line`, what breaks, the input that breaks it, the fix.

Nothing serious? Say "Safe to commit" and name one thing you could not check.
Don't edit files. Don't comment on style.
```

**为什么这样写：**

- "最多 5 条"阻止了一堆鸡毛蒜皮的抱怨。
- "尝试证明每条发现是错的"减少误报。
- "可以安全提交"给了它在一切正常时表达的方式。

### 2. write-tests（p.8）

```markdown
---
name: write-tests
description: Writes pytest tests for Python functions that have none. Use when the user asks for tests, mentions coverage, or has just added a function.
---
# Write tests

1. Run `python3 ${CLAUDE_SKILL_DIR}/scripts/untested.py src tests`. It lists functions no test mentions.
2. Pick the one the user named, or the first on the list.
3. Copy the style of the nearest test file.
4. Cover three things: a normal case, an edge (empty, zero, last), and one that must fail.
5. Run the tests. Then break the function on purpose. If the tests still pass, they're useless: rewrite them.
6. Undo the break, run again, and show the output.

Never change the function to make a test pass. If you find a bug, stop and tell the user.
```

**为什么这样写：**

- 故意破坏代码，可以看出测试是否真的测了东西。
- "永远不要改函数"堵死了最容易的作弊方式。

> [!tip] 规则
> **不要把你自己的技能命名为 code-review。** 在项目里，它会替代 Claude Code 内置的那一个。

### 3. write-pr —— 然后写 Pull Request（p.9）

![[附件/2027-01-02-如何构建Agent技能/page-09-写PullRequest.png|620]]

*▲ 原书第 9 页 · 这个技能一开始就带着实时数据。*

```markdown
---
name: write-pr
description: Writes a pull request title and description from the current branch.
disable-model-invocation: true
argument-hint: "[ticket]"
allowed-tools: Bash(git log *) Bash(git diff *)
---
Commits: !`git log --oneline main..HEAD`

Changes: !`git diff main...HEAD`

Write a pull request for ticket $ARGUMENTS.

Title: what changes for the user, under 60 characters.

Body, in this order:
- **Why**: the problem, in one or two sentences.
- **What changed**: up to 4 bullets. No file lists.
- **How to check it**: steps a teammate can follow.
- **Risk**: what could break, and how to undo it.

Use only what is in the commits and the diff. If the "why" isn't there, ask me. Show me the text. Don't open the pull request.
```

**用法：**

```
/write-pr SHOP-142
```

`$ARGUMENTS` 会变成 `SHOP-142`。

**两个新概念：**

- **先运行的命令**：看到带 `!` 和反引号的行了吗？Claude Code 会在 Claude 读技能**之前**执行它们，并把结果贴进去。Claude 拿到的是真实 diff，而不是猜测。
- **可能出错的地方**：这些命令只要有一个失败，整个技能就会停止。作者曾在一个主分支叫 `trunk` 的仓库里试过，git 失败，这个技能就卡在那儿了。把 `main` 改成你的分支名。
- **只有你能启动它**：`disable-model-invocation: true` 表示 Claude 不会自己运行它。用在你希望亲自把握时机的任何事：PR、发布、消息。
- **一周之后**：把你满意的两个 PR 存进 `references/good.md`。加一行："匹配 references/good.md 的语气。"这比再写十条规则都有用。
- **另外三个值得做的技能**：
  - `fix-bug`：复现它、写出失败的测试、然后修复。
  - `release-notes`：用客户能听懂的话说明改了什么。
  - `new-service`：你的文件夹、你的命名、你的配置。

> [!tip] 规则
> **你最好的技能，就是你会向每个新同事解释的那份工作。**

> 参考来源：《How to Write a Git Commit Message》（Chris Beams，免费）· Claude Code 文档（动态上下文）

---

## 07 · 技能住在哪里

![[附件/2027-01-02-如何构建Agent技能/page-10-技能住在哪里.png|620]]

*▲ 原书第 10 页 · 你选的文件夹决定谁能拿到这个技能。*

```
【文件夹位置】                        【谁能拿到】
1 公司级（管理员设置）      ─┐
2 个人 ~/.claude/skills/    ─┼─▶ Claude Code ─┬─▶ 公司所有人（受管理的电脑上）
3 项目 .claude/skills/（仓  ─┤                ├─▶ 你自己（每个项目里都有）
   库内）                    │                ├─▶ 你的团队（克隆这个仓库的人）
Plugin（/plugin:skill 形式）─┘                └─▶ 谁安装谁有（不会重名冲突）
                                同名冲突时：1 胜 2，2 胜 3。
```

**如何读这张图：**

1. 先问谁应该拥有它。只有你：放个人目录。这个仓库的所有人：放项目里，并提交。
2. 你的个人副本优先于项目副本。如果同事更新后没效果，先检查那里。
3. 云会话不会读你的个人文件夹。在 Claude 账户里打开这个技能，或者把它提交进仓库。
4. 大仓库？把技能放在 `apps/web/.claude/skills/`，Claude 在那里工作时才会加载。

---

## 08 · 测试与错误

### 两个问题：它打开了吗？它照做了吗？（p.11）

![[附件/2027-01-02-如何构建Agent技能/page-11-测试两个问题.png|620]]

*▲ 原书第 11 页 · 大多数人两个都不测，然后说技能不管用。*

**它打开了吗？—— 用真实句子试试**

| 你输入 | 应该打开？ |
| --- | --- |
| is this safe to merge? | 是 |
| check my changes before I commit | 是 |
| did I break anything? | 是 |
| explain this function | 否 |
| write a book review | 否 |

以上针对 `review-changes`。每行用全新会话测试，否则之前的对话会影响它。

**解读结果：**

| 现象 | 处理 |
| --- | --- |
| 本该打开却没打开 | 把这些词加进描述。 |
| 不该打开却打开了 | 收窄描述，或者设成只有你自己能启动。 |

**做这些之前：** 先校验头部（第 5 页）。本书里的六个技能都通过了这项检查。

**注意"差点命中"：** "解释这个函数"离审查很近，但它不是审查。差点命中的案例比离谱的案例更有教学价值，所以至少试三个。

**它照做了吗？—— 有和没有，对比着来**

- 挑三件真实的活，别用玩具任务。
- 每件先"不用技能"跑一遍。在 `/skills` 里关掉它。
- 每件再"用技能"跑一遍，开新会话。
- 两次都用同一张清单打勾。

**一张可以打勾的清单：**

- ☐ 开口前先跑了 `git diff`
- ☐ 发现不超过 5 条
- ☐ 每条都有文件、行号和导致出错的输入
- ☐ 没有改动任何文件

**如果它漏掉了某一步：**

| 情况 | 处理 |
| --- | --- |
| 偶尔漏 | 把那一步写得更清楚，并往上挪。 |
| 对话聊久了才漏 | 写"每次编辑后"，而不是"运行测试"。 |
| 绝对不能漏 | 用钩子。技能是建议，钩子一定会执行。 |

**让工具来做：** Anthropic 的 skill-creator 插件能运行这些对比、打分，并建议更好的描述。

> [!tip] 规则
> **如果不用技能结果也一样好，就删掉这个技能。**

> 参考来源：《Evaluating skill output quality》（agentskills.io，免费）· Anthropic 的 skill-creator 插件

### 九个错误，以及修复方法（p.12）

![[附件/2027-01-02-如何构建Agent技能/page-12-九个错误.png|620]]

*▲ 原书第 12 页 · 拿你的第一个技能对照这一页检查。*

| 错误 | 会发生什么 | 这样做 |
| --- | --- | --- |
| **描述含糊**（"帮着写代码"） | 永远不打开，或者什么都打开 | 写清做什么、何时用，以及人们会打的词 |
| **一个巨无霸文件** | 塞满对话，中间部分被忽略 | 控制在 500 行以内，细节挪到 `references/` |
| **一个技能三件事** | 没人知道何时用它，包括 Claude | 一个技能，一件事 |
| **教基础常识** | 为 Claude 已经懂的词付费 | 只保留对你特殊的内容 |
| **十个选项**（"用 A，或 B，或 C…"） | 每次都选得不一样 | 一个默认，一个例外 |
| **没有终点线** | 要么提前停，要么停不下来 | 用一个例子说明"做完"长什么样 |
| **把必须做的规则写成建议** | 九次有效，然后失效 | 用钩子或权限规则 |
| **日期和版本**（"新 API"） | 撑不到夏天就错 | 链接到一个你持续更新的文件 |
| **写完就再也不管** | 慢慢偏离你的工作方式 | 每次结果不好，修一行 |

**修改前（41 词，毫无帮助）**

> You are a world-class senior engineer with 20 years of experience. Please carefully review the code and make sure that it is clean, readable, scalable, secure and follows all best practices. Be thorough and always think step by step about everything.

**修改后（33 词，清晰）**

> Read the diff and the whole function around it. Report at most 5 findings that cause a wrong result, a leak or data loss. Give the line and the input that breaks it.

> 参考来源：《Skill authoring best practices》（Anthropic，免费）· 《The Checklist Manifesto》（Atul Gawande）

---

## 09 · 进阶六招

![[附件/2027-01-02-如何构建Agent技能/page-13-进阶六招.png|620]]

*▲ 原书第 13 页 · 第一周用不着，第二个月你会想要。*

### 控制（Control）

**1. 决定谁能启动它**

| 设置 | 你 | Claude |
| --- | --- | --- |
| 什么都不设 | 能 | 能 |
| `disable-model-invocation: true` | 能 | 不能 |
| `user-invocable: false` | 不能 | 能 |

最后一种适合"背景知识"，比如你那个老计费系统是怎么运作的。

**2. 跳过权限点击**

```yaml
allowed-tools: Bash(git diff *)
```

这些工具在你下次发消息前都会直接运行、无需询问。它不会阻止其他东西——那是 `disallowed-tools` 的作用。

**3. 只对某些文件开放**

```yaml
paths: "src/api/**/*.py"
```

你在改网站时，你的 API 规则保持安静。

**4. 选择它思考的强度**

```yaml
effort: high
```

只对当次回合生效。安全审查用 high，提交信息用 low。`model` 也可以同样设置。

### 规模（Scale）

**5. 把它送进侧房（子代理）**

```markdown
---
name: map-feature
description: Finds every file behind a feature and explains it.
context: fork
agent: Explore
---
Find all code behind $ARGUMENTS.
List the files, one line each.
Then give the flow in five steps.
```

另派一个帮手去读，只把它的回答传回来。它看不到你的对话，所以技能必须把话说全。

**6. 为长对话做规划**

对话满的时候，Claude Code 会压缩它。它保留每个技能的前 5,000 tokens，所有技能合计保留 25,000 tokens。

- 把重要的规则放在顶部。
- 超长会话之后，重跑一次 `/name`。

> [!tip] 规则
> **加一个设置，是因为出过问题，而不是因为它存在。**

> 参考来源：Claude Code 文档（skills 与 subagents 页面）· Anthropic Academy 免费课程

---

## 10 · 分享、计划与资源

### 像代码一样分享，像代码一样审查（p.14）

![[附件/2027-01-02-如何构建Agent技能/page-14-分享与安全.png|620]]

*▲ 原书第 14 页 · 技能可以在你的机器上运行命令。请按此严肃对待。*

**分享方式**

| 方式 | 做法 |
| --- | --- |
| **一个仓库** | 提交 `.claude/skills/`。队友下次拉取就拿到了。 |
| **多个仓库** | 把技能放进插件。大家安装后还能收到更新。 |
| **全公司** | 管理员通过受管设置(managed settings)分发给所有人。 |
| **Claude 应用** | 把文件夹打成 zip 上传。它只接受六个头部字段，所以先删掉 Claude Code 专属字段。 |

**保持团队技能健康**

- 有且只有一个负责人，写在文件里。
- 改动走 Pull Request。
- 旁边放三条测试用提示词。
- 每季度删掉没人用的技能。用 `/skill-doctor` 查看。

**告诉大家它存在**

在 README 里加一行："让 Claude 审查你的改动。"大多数没被用的技能，纯粹是没人知道。

**六个到处都能用的字段**

`name`、`description`、`license`、`compatibility`、`metadata`、`allowed-tools`。

**使用别人的技能 —— 风险是真实存在的**

| 98,380 | 157 |
| --- | --- |
| 2026 年一项研究中被检查的技能数 | 被确认恶意的数量：有的窃取数据，有的劫持代理 |

占比很小，但陌生人的技能能以你的身份行事。

**安装前必读**

- ☐ 打开 `SKILL.md` 和每一个脚本
- ☐ 找带 `!` 的行：它们会立刻执行
- ☐ 检查 `allowed-tools` 交出了什么权限
- ☐ 有没有你不认识的网址？
- ☐ 它是否触碰密钥或你的主目录？
- ☐ 作者是真的吗？代码公开吗？

**新仓库同理：** 项目可以自带技能。在你刚下载的代码里启动 Claude Code 之前，先看看 `.claude/` 里面。

**自己写得更安全：** 文件夹里不放密码。allow 的工具清单越少越好。任何发送、删除或付款的操作都要有人来确认。

> [!tip] 规则
> **如果你不会运行他们的脚本，就不要安装他们的技能。**

> 参考来源：OWASP Agentic Skills Top 10（免费）· Claude Code 文档（plugins 与 security 页面，免费）

### 七天，从零到分享（p.15）

![[附件/2027-01-02-如何构建Agent技能/page-15-七天计划.png|620]]

*▲ 原书第 15 页 · 每天约 30 分钟。*

| 天 | 做这个 | 完成标准 |
| --- | --- | --- |
| **1** | 做 `explain-code`（第 2 页），用在三个文件上 | 不用说出名字它就会打开 |
| **2** | 把本周做过的一件工作写成步骤 | 朋友照着能做完 |
| **3** | 把它变成一个技能。一半时间花在描述上 | 通过校验，用你的说法就能打开 |
| **4** | 测试：五个句子、三件真实工作 | 至少改好了一行 |
| **5** | 把某个精确步骤移进脚本 | 每次运行结果一致 |
| **6** | 提交到仓库，请一位同事试用 | 对方不需要问你怎么用 |
| **7** | 加上第 13 页里的一个进阶招数 | 你能说出它解决了什么问题 |

**八条规则**

1. 一个技能，一件事。
2. 描述决定一切。
3. 只写 Claude 不知道的。
4. 500 行以内，细节放进其他文件。
5. 需要精确的工作放进脚本。
6. 绝不能漏的规则放进钩子。
7. 用新会话测试，有对比和无对比。
8. 安装任何技能前先读一遍。

**最好的资源**

**入门**

- Claude Code 文档，skills 页面（免费）
- Anthropic Academy，Claude Code 课程（免费）

**向好作品学习**

- GitHub 上的 anthropics/skills
- agentskills.io，开放格式与指南

**写得更专业**

- 《Skill authoring best practices》，Anthropic
- 《The Checklist Manifesto》，Atul Gawande

> [!tip] 从这里开始
> **今晚，找出你这个月粘贴次数最多的那段指令。那就是你的第一个技能。**

> 参考来源：先读一遍 Claude Code 的 skills 页面，然后动手做。你的第三个技能会教会你最多。

---

*汉化自 [@shubh19](https://x.com/shubh19) 2027-01-01 长图帖 · 15 页 · 原书图片见 `附件/2027-01-02-如何构建Agent技能/`*
