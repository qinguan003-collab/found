---
title: "20 个 LLM 工程概念：2027 年要学的 20 个概念（中文图解）"
original_title: "20 LLM engineering concepts to learn in 2027"
author: "Cyril（@cyrilXBT）"
source: https://x.com/cyrilXBT/status/2138704861206331433
published: 2026-12-31
translated: 2027-01-02
tags:
  - 译文
  - LLM工程
  - 提示词工程
  - RAG
  - 评测
---

# 20 个 LLM 工程概念：2027 年学习清单（中文图解）

> [!info] 原帖信息
> - **原题**：20 LLM engineering concepts to learn in 2027
> - **作者**：Cyril（[@cyrilXBT](https://x.com/cyrilxBT)）
> - **发布**：2026-12-31
> - **原文**：<https://x.com/cyrilxBT/status/2138704861206331433>
> - **形式**：原帖为 20 张 2160×2880 图文页，一页一个概念；本笔记每节先嵌对应的中文重制整页图版，再按原页顺序拆成文字，图与文一一对应
> - **代码**：保留原帖代码原样、可直接运行，仅注释汉化

> [!abstract] 一句话本质
> 这 20 个概念是一条**从「会问」到「敢上线」的流水线**：先把话说清楚（01–05），再把资料喂对（06–11），然后用同一把尺子量、用限流和批量把成本压下来（12–15），最后加护栏、压延迟、管版本，才敢把系统放进生产（16–20）。

> [!quote] 每节怎么读
> 每节第一眼是**整页中文图版**（显示宽 520，点击图片可放大到 2160×2880），下面按原页版式拆成文字：**正文**（==高亮== 是要点）→ **图解流程**（加粗是当前步骤）→ **代码**（可运行，注释已汉化）→ **三条旁注** → **对照表** → **练习**。看原图、读文字，二选一都行。

## 总览 · 20 个概念地图

| # | 概念 | 一句话人话 | 分组 |
| --- | --- | --- | --- |
| 01 | [[#01 · Token 与上下文窗口\|Token 与上下文窗口]] | 模型按 token 读写，窗口是输入加回答的总上限 | 说话 |
| 02 | [[#02 · 消息角色\|消息角色]] | system 定规则、user 提任务、assistant 是历史，历史要自己带上 | 说话 |
| 03 | [[#03 · 采样与温度\|采样与温度]] | 温度调概率分布的陡峭度；有标准答案就调低 | 说话 |
| 04 | [[#04 · 少样本示例\|少样本示例]] | 给几个做好的例子，比一大段描述更快教会格式 | 说话 |
| 05 | [[#05 · 流式输出\|流式输出]] | 边生成边返回：不缩短总时长，但缩短等待感 | 说话 |
| 06 | [[#06 · 嵌入向量\|嵌入向量]] | 把含义变成向量，语义相近、方向就相近 | 喂资料 |
| 07 | [[#07 · 切块\|切块]] | 先按结构切、再按长度切，每块要单独讲得通 | 喂资料 |
| 08 | [[#08 · 向量搜索\|向量搜索]] | 找最相近的块；质量取决于切块和嵌入模型，不是数据库 | 喂资料 |
| 09 | [[#09 · 混合搜索\|混合搜索]] | 关键词和向量两路都跑，RRF 按名次合并，不需要统一分数 | 喂资料 |
| 10 | [[#10 · 重排\|重排]] | 便宜地多召回，再让重排模型把最合适的排到最前 | 喂资料 |
| 11 | [[#11 · 依据与引用\|依据与引用]] | 只根据给定资料作答，并让代码校验它引用的 ID 真实存在 | 喂资料 |
| 12 | [[#12 · 评测集\|评测集]] | 固定用例加固定打分，每次改动前后都跑同一套 | 度量成本 |
| 13 | [[#13 · LLM 当裁判\|LLM 当裁判]] | 自由文本让模型按量表打分，先用人工评分校准裁判 | 度量成本 |
| 14 | [[#14 · 速率限制\|速率限制]] | 主动排队降速待在限额内，别等 429 才反应 | 度量成本 |
| 15 | [[#15 · 批量处理\|批量处理]] | 没人等的离线活交给 Batch API：更便宜、更晚取结果 | 度量成本 |
| 16 | [[#16 · 模型路由\|模型路由]] | 简单请求走小模型，拿不准的一律走强模型 | 上线 |
| 17 | [[#17 · 提示词还是微调\|提示词还是微调]] | 先改提示词和示例；反复做不好的稳定任务才微调 | 上线 |
| 18 | [[#18 · 护栏\|护栏]] | 输入和输出两侧都用代码兜底，不指望模型听话 | 上线 |
| 19 | [[#19 · 延迟预算\|延迟预算]] | 拆开量首 token 时间与总耗时，先压缩最慢的一步 | 上线 |
| 20 | [[#20 · 提示词版本管理\|提示词版本管理]] | 提示词进版本控制，每个答案都能追到是哪个版本写的 | 上线 |

---

## 第一组 · 先学会把话说清楚（01–05）

### 01 · Token 与上下文窗口

*原页 Tokens and context windows · 来源：OpenAI 文档，tiktoken 与模型（models）页面。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-01-token与上下文窗口.png|520]]

*图 1.1 · 窗口同时装下输入和回答。*

模型读到的不是「单词」，而是 token（词元）。上下文窗口（context window）是一次请求能装下的全部 token 上限，回答也算在内。==每个 token 都要花钱、占注意力，所以只发送任务真正需要的东西。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 系统提示词（始终发送） → 文档（检索得到） → 问题（来自用户） → **回答（预留空间）**

**代码 · `tokens.py`**

```python
import tiktoken

enc = tiktoken.get_encoding("o200k_base")

def count(text):
    return len(enc.encode(text))

prompt = "Summarise the refund policy in three lines."
print(count(prompt))

# 单次请求的粗略预算
WINDOW = 128_000
RESERVED_FOR_ANSWER = 2_000
print(WINDOW - RESERVED_FOR_ANSWER, "tokens left for input")
```

> [!tip] 三条旁注
> - **先数再发。** 发长文档之前，先检查它的 token 数量。
> - **留出余量。** 回答和提示词共用同一个窗口。
> - **准备工作。** `pip install tiktoken openai`

**表 1.1** · *粗略的 token 数量*

| 文本 | 大约 |
| --- | --- |
| **一个英文单词** | 1 到 2 个 token |
| **一页散文** | 400 到 600 个 token |
| **一份很长的 PDF 报告** | 数万个 token |

> [!note] 练习
> 数一数你最长的提示词有多少 token，删掉任务用不到的一部分，再数一次。

### 02 · 消息角色

*原页 Message roles · 来源：OpenAI 文档，文本生成与消息角色。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-02-消息角色.png|520]]

*图 2.1 · 一次对话，就是按顺序发送的一张消息列表。*

一次对话请求就是一串消息，每条消息都带一个角色：system、user 或 assistant。==凡是整个对话都必须遵守的规则，都要放进 system 消息，而不是每一轮用户消息里都重复一遍。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> **System（常驻规则）** → User（提出请求） → Assistant（历史回复） → User（下一个问题）

**代码 · `roles.py`**

```python
from openai import OpenAI

client = OpenAI()

messages = [
    {"role": "system",
     "content": "You help shop staff. Answer briefly."},
    {"role": "user",
     "content": "Can I return a sale item?"},
    {"role": "assistant",
     "content": "Sale items: within 14 days."},
    {"role": "user",
     "content": "And if I lost the receipt?"},
]

r = client.chat.completions.create(
    model="gpt-4.1-mini", messages=messages
)
print(r.choices[0].message.content)
```

> [!tip] 三条旁注
> - **顺序很重要。** 越靠前的消息，越会为后面的对话定下框架。
> - **历史是自己带上的。** API 是无状态的，每一轮都要把之前的消息重新发一遍。
> - **Developer 角色。** 较新的 OpenAI 模型把 system 角色叫作 developer。

**表 2.1** · *每类指令该放哪里*

| 指令 | 角色 |
| --- | --- |
| **语气、格式与限制** | System |
| **任务或问题** | User |
| **之前说过什么** | Assistant |

> [!note] 练习
> 把一条重复出现的指令从用户提示词里挪进 system 消息，确认回答没有变化。

### 03 · 采样与温度

*原页 Sampling and temperature · 来源：OpenAI API 参考，temperature。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-03-采样与温度.png|520]]

*图 3.1 · 温度在选出 token 之前，重塑了概率分布。*

温度（temperature）决定了模型挑下一个 token 时概率分布有多「陡」。温度低，最可能的 token 更容易被选中；温度高，更冷门的 token 也有机会。==当答案只有一个正确答案时，用低温度。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 分数（给每个 token 打分） → **温度（拉陡或拉平）** → 挑选（采样一个 token） → 下一个 token（逐个重复）

**代码 · `temperature.py`**

```python
from openai import OpenAI

client = OpenAI()

def ask(prompt, temperature):
    r = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=temperature,
    )
    return r.choices[0].message.content

print(ask("Classify: 'The app keeps crashing.'", 0))
print(ask("Write three names for a note app.", 1))
```

> [!tip] 三条旁注
> - **不是「真理旋钮」。** 温度低让回答更稳定，不代表更正确。
> - **只拧一个旋钮。** temperature 和 top_p 二选一调，别同时调。
> - **仍然会变。** 即使温度设为 0，相同的请求也可能给出不同结果。

**表 3.1** · *温度的起点参考*

| 任务 | 温度 |
| --- | --- |
| **分类或信息抽取** | 0 到 0.2 |
| **摘要与客服回复** | 0.2 到 0.5 |
| **起名、创意与草稿** | 0.7 到 1 |

> [!note] 练习
> 同一个分类提示词，用温度 0 跑五次、温度 1 跑五次，比较答案发生变化的频率。

### 04 · 少样本示例

*原页 Few-shot examples · 来源：Brown 等，2020，Language models are few-shot learners。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-04-少样本示例.png|520]]

*图 4.1 · 示例在真实输入之前，先把模式亮出来。*

少样本提示（few-shot prompting）是先给模型几个已经做好的示例，再让它处理真实输入。示例能同时教会格式和语气，比一大段描述快得多。==要挑那些看起来像难题的示例。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 指令（要做什么） → **示例（输入与答案）** → 新输入（还没有答案） → 回答（相同格式）

**代码 · `few_shot.py`**

```python
from openai import OpenAI

client = OpenAI()

SYSTEM = """Label each support message.
Message: My card was charged twice.
Label: billing
Message: The app closes when I open settings.
Label: bug
Message: How do I change my email?
Label: account"""

r = client.chat.completions.create(
    model="gpt-4.1-mini",
    temperature=0,
    messages=[
        {"role": "system", "content": SYSTEM},
        {"role": "user",
         "content": "Message: I can't log in since yesterday."},
    ],
)
print(r.choices[0].message.content)
```

> [!tip] 三条旁注
> - **保持简短。** 每个示例在每次调用时都要消耗 token。
> - **格式一致。** 示例要写得和期望的回答一模一样。
> - **小心标注。** 一个标错的示例，会教出错误的模式。

**表 4.1** · *说清楚，还是做示范*

| 情形 | 更好的选择 |
| --- | --- |
| **任务简单、标签清晰** | 一句简短指令 |
| **输出格式要求严格** | 两三个示例 |
| **边界情况很多** | 边界情况的示例 |

> [!note] 练习
> 挑一个总返回错误格式的提示词，按你想要的格式补上两个示例，再对比结果。

### 05 · 流式输出

*原页 Streaming · 来源：OpenAI 文档，流式响应。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-05-流式输出.png|520]]

*图 5.1 · 后面还在写的时候，用户已经看到字了。*

流式输出（streaming）是指 API 一边生成、一边把答案切成小块发回来，所以开头几个字很快就出现。==流式并不会让答案更早完成，它只是让等待感觉更短。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 请求（只发一次） → **首个 token（立刻显示）** → 更多片段（陆续追加） → 完成（完整答案）

**代码 · `stream.py`**

```python
from openai import OpenAI

client = OpenAI()

stream = client.chat.completions.create(
    model="gpt-4.1-mini",
    messages=[{"role": "user",
               "content": "Explain embeddings simply."}],
    stream=True,
)

answer = []
for chunk in stream:
    piece = chunk.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
        answer.append(piece)

full_answer = "".join(answer)
```

> [!tip] 三条旁注
> - **处理中断。** 流可能提前结束，要显示错误，而不是半个答案。
> - **最后再计数。** 用量统计在最后一个数据块里才给出。
> - **工具调用也一样。** 工具调用的参数同样是一段段到达的。

**表 5.1** · *什么时候该用流式*

| 场景 | 用流式？ |
| --- | --- |
| **有人在读答案** | 用 |
| **代码要把答案当 JSON 解析** | 通常不用 |
| **聊天界面里的长回答** | 用 |

> [!note] 练习
> 给一个聊天界面加上流式，分别在有流式和无流式时，测量第一个字出现要多久。

---

## 第二组 · 再学会把资料喂对（06–11）

### 06 · 嵌入向量

*原页 Embeddings · 来源：OpenAI 文档，embeddings。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-06-嵌入向量.png|520]]

*图 6.1 · 含义变成了一个可以相互比较的点。*

嵌入（embedding）是一串数字，用来表示一段文本的含义。意思相近的文本，得到的向量方向也相近。==嵌入能找出那些一个字面都不重合的匹配，这是关键词搜索做不到的。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 文本（一句话） → **嵌入模型（把文本变成数字）** → 向量（例如 1536 个数字） → 比较（余弦相似度）

**代码 · `embeddings.py`**

```python
import numpy as np
from openai import OpenAI

client = OpenAI()

def embed(texts):
    r = client.embeddings.create(
        model="text-embedding-3-small", input=texts
    )
    return np.array([d.embedding for d in r.data])

def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a)
                   * np.linalg.norm(b)))

q, a, b = embed([
    "How do I get my money back?",
    "Refunds are paid within five days.",
    "Our office is closed on Sundays.",
])
print(cosine(q, a), cosine(q, b))
```

> [!tip] 三条旁注
> - **用同一个模型。** 只能比较由同一个嵌入模型生成的向量。
> - **余弦。** 余弦相似度衡量的是两个方向有多接近。
> - **先归一化。** 对单位向量来说，点积就等于余弦。

**表 6.1** · *关键词搜索还是嵌入*

| 你要找的 | 更合适 |
| --- | --- |
| **精确的订单号或代码** | 关键词搜索 |
| **换了说法的同一个问题** | 嵌入 |
| **既要精确名称又要语义** | 混合搜索，见第 9 页 |

> [!note] 练习
> 给五个客服问题和五篇帮助文档做嵌入，为每个问题打印余弦得分最高的那篇文档。

### 07 · 切块

*原页 Chunking · 来源：OpenAI 文档，检索与文本切块。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-07-切块.png|520]]

*图 7.1 · 先看结构，再看长度。*

长文档在嵌入和存储之前，要先切成块（chunk）。一块文本单独拿出来也要讲得通，同时还要足够具体。==先按结构切——比如标题、段落——再考虑按长度切。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 文档（很多页） → 章节（按标题分） → **块（带重叠）** → 嵌入（并存储）

**代码 · `chunk.py`**

```python
def chunk_text(text, size=800, overlap=100):
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    chunks, start = [], 0
    while start < len(text):
        end = min(start + size, len(text))
        # 尽量在空格处断开
        if end < len(text):
            space = text.rfind(" ", start, end)
            if space > start:
                end = space
        chunks.append(text[start:end].strip())
        if end == len(text):
            break
        start = max(end - overlap, start + 1)
    return chunks

parts = chunk_text(open("handbook.txt").read())
print(len(parts), "chunks")
```

> [!tip] 三条旁注
> - **重叠。** 共享一小段文字，跨边界的想法就不会被一刀切断。
> - **保留元数据。** 每一块都存下来源、标题和页码。
> - **要实测。** 块大小是一个需要验证的设定，不是一条规则。

**表 7.1** · *怎么选块大小*

| 文档类型 | 可以试试 |
| --- | --- |
| **短问答的 FAQ** | 一个问题一块 |
| **带标题的手册** | 先按小节切 |
| **内容密集的报告** | 更小的块 + 重叠 |

> [!note] 练习
> 把同一份文档分别按 400 和 1200 字符切块，问同样的五个问题，记录哪种大小更常找到答案。

### 08 · 向量搜索

*原页 Vector search · 来源：OpenAI 文档，embeddings 与向量搜索。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-08-向量搜索.png|520]]

*图 8.1 · 最接近的块，成为回答所需的上下文。*

向量搜索会返回那些与问题嵌入最接近的已存储块。==检索质量更取决于块切得好不好、嵌入模型选得对不对，而不是数据库本身。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 问题（先做嵌入） → 索引（存好的向量） → **Top k（最接近的块）** → 提示词（问题 + 块）

**代码 · `search.py`**

```python
import numpy as np

def top_k(query_vec, doc_vecs, k=3):
    q = query_vec / np.linalg.norm(query_vec)
    norms = np.linalg.norm(doc_vecs, axis=1, keepdims=True)
    d = doc_vecs / norms
    scores = d @ q
    best = np.argsort(scores)[::-1][:k]
    return [(int(i), float(scores[i])) for i in best]

# doc_vecs：每块一个嵌入，要和查询用同一个模型
# for i, score in top_k(query_vec, doc_vecs):
#     print(round(score, 3), chunks[i])
```

> [!tip] 三条旁注
> - **Top k。** 先多返回几个候选，再决定用几个。
> - **过滤。** 按用户、日期或文档类型限定搜索范围。
> - **隔离用户。** 绝不把别的客户的文件搜给这个客户。

**表 8.1** · *精确搜索还是近似搜索*

| 数据规模 | 做法 |
| --- | --- |
| **几千个块** | 逐个全比 |
| **几百万个块** | 用近似索引 |
| **客户很多** | 先按客户过滤 |

> [!note] 练习
> 用 20 个块搭一个小检索，对五个问题打印前 3 条结果，标出没有帮助的结果。

### 09 · 混合搜索

*原页 Hybrid search · 来源：Cormack、Clarke 与 Buettcher，2009，Reciprocal rank fusion。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-09-混合搜索.png|520]]

*图 9.1 · 两路搜索，按名次合并。*

关键词搜索擅长精确的名称和代码，向量搜索擅长语义匹配。混合搜索会把两种都跑一遍，再把结果合并。==倒数排名融合（RRF）按名次合并列表，所以两边的分数不需要统一量纲。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 关键词（排序列表） + 向量（排序列表） → **RRF（按名次合并）** → 结果（合并成一个列表）

**代码 · `hybrid.py`**

```python
def rrf(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = (scores.get(doc_id, 0)
                              + 1 / (k + rank))
    return sorted(scores, key=scores.get, reverse=True)

keyword_hits = ["d12", "d7", "d3", "d9"]
vector_hits = ["d3", "d5", "d12", "d1"]

print(rrf([keyword_hits, vector_hits]))
```

> [!tip] 三条旁注
> - **看名次，不看分数。** RRF 用的是每条结果在各自列表里的位置。
> - **k 起平滑作用。** 常用取值是 k = 60。
> - **然后再重排。** 重排模型可以重新调整合并后的列表，见第 10 页。

**表 9.1** · *哪种查询用哪种搜索*

| 查询 | 更强的搜索 |
| --- | --- |
| **'Error E-4021'** | 关键词 |
| **'Why is my payment failing?'** | 向量 |
| **'Refund rules for order A17'** | 混合 |

> [!note] 练习
> 用十条查询分别跑关键词搜索和向量搜索，用 RRF 合并，数一数有多少条结果进入了前 3。

### 10 · 重排

*原页 Reranking · 来源：Nogueira 与 Cho，2019，Passage re-ranking with BERT。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-10-重排.png|520]]

*图 10.1 · 对一份短名单，做第二次、更慢的细读。*

第一次搜索又快又粗。重排模型（reranker）会拿问题和每个候选段落对照，给「答得有多好」打分。==用很低的成本多召回一些候选，再让重排模型把最合适的段落排到最前面。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 搜索（前 30 条） → **重排模型（问题 + 段落）** → 前 5 条（最优的在前） → 模型（作答）

**代码 · `rerank.py`**

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

question = "How long do refunds take?"
candidates = [
    "Refunds are paid within five business days.",
    "Our office is closed on Sundays.",
    "To ask for a refund, open Orders and choose Return.",
]

scores = reranker.predict([(question, c) for c in candidates])
order = sorted(zip(scores, candidates), reverse=True)
for score, text in order:
    print(round(float(score), 2), text)
```

> [!tip] 三条旁注
> - **交叉编码器。** 它把问题和段落当成一条输入一起打分。
> - **段落更少。** 排序更准，提示词里要塞的块就能更少。
> - **多花时间。** 重排是额外的一步，记得测延迟。

**表 10.1** · *只搜索、还是加重排*

| 需求 | 做法 |
| --- | --- |
| **大量块里快速查** | 只搜索 |
| **要精准的头部结果** | 先搜索，再重排 |
| **集合非常小** | 全部重排 |

> [!note] 练习
> 拿 20 个问题，比较只搜索的前 3 条和重排后的前 3 条，数一数找到答案的数量。

### 11 · 依据与引用

*原页 Grounding and citations · 来源：Lewis 等，2020，Retrieval-augmented generation。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-11-依据与引用.png|520]]

*图 11.1 · 资料进去，引用出来，再由代码去核对。*

有依据的回答（grounded answer）建立在你给的资料之上，并且会指出用了哪些资料。给每段资料一个 ID，让模型引用它实际用到的 ID。==只有当你的代码去校验引用、并且读者能点开原文时，引用才有用。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 问题（来自用户） → 资料段落（带 ID） → **回答（带引用）** → 校验（ID 必须存在）

**代码 · `cite.py`**

```python
import re

def build_context(passages):
    parts = [f"[{p['id']}] {p['text']}" for p in passages]
    return "\n\n".join(parts)

RULES = """Answer only from the passages below.
Cite each fact with its ID, like [P2].
If the passages do not contain the answer,
say: Not in the sources."""

def bad_citations(answer, passages):
    known = {p["id"] for p in passages}
    cited = set(re.findall(r"\[(P\d+)\]", answer))
    return cited - known
```

> [!tip] 三条旁注
> - **允许拒答。** 明确告诉模型：「资料里没有」也是合格的回答。
> - **给出处。** 每个 ID 都链接到具体文档和小节。
> - **核对说法。** 引用是真的，也可能挂在一个错误的说法上。

**表 11.1** · *每种回答该怎么处理*

| 回答 | 处理 |
| --- | --- |
| **引用的 ID 都存在** | 展示，并附上来源链接 |
| **引用了不存在的 ID** | 重新生成，或标记出来 |
| **说「资料里没有」** | 照实说，或再搜一次 |

> [!note] 练习
> 问十个文档回答不了的问题，统计模型有多少次说「资料里没有」，而不是瞎猜。

---

## 第三组 · 用同一把尺子量、把成本压下来（12–15）

### 12 · 评测集

*原页 Eval sets · 来源：OpenAI 文档，评测最佳实践。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-12-评测集.png|520]]

*图 12.1 · 同一批用例，每一次改动都跑。*

评测集（eval set）是一份固定的输入清单，外加一套给输出打分的方法。每次改提示词或换模型，前后都跑一遍。==没有固定集合，每次改动就只能靠你碰巧还记得的几个例子来评判。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 收集（真实用例） → 打分（预期结果） → **运行（改动前后）** → 对比（分数）

**代码 · `evals.py`**

```python
from openai import OpenAI

client = OpenAI()
SYSTEM = "Label as billing, bug or account."

def ask_label(text):
    r = client.chat.completions.create(
        model="gpt-4.1-mini", temperature=0,
        messages=[{"role": "system", "content": SYSTEM},
                  {"role": "user", "content": text}],
    )
    return r.choices[0].message.content

CASES = [
    ("My card was charged twice.", "billing"),
    ("The app closes on settings.", "bug"),
    ("How do I change my email?", "account"),
]

passed = sum(ask_label(t).strip().lower() == e
             for t, e in CASES)
print(f"{passed}/{len(CASES)} passed")
```

> [!tip] 三条旁注
> - **用真实输入。** 用例要来自真实请求和真实出过的错。
> - **评分要简单。** 很多任务用精确匹配或一条规则就够了。
> - **别随手改它。** 改动评测集要有意为之，而不是顺手改的。

**表 12.1** · *怎么打分*

| 输出类型 | 评分方式 |
| --- | --- |
| **标签或数字** | 精确匹配 |
| **像 JSON 这样的格式** | 在代码里检查字段 |
| **自由文本回答** | 量表或 LLM 裁判，见第 13 页 |

> [!note] 练习
> 为同一个任务写 20 条用例，其中 5 条是以前失败过的；跑一遍，记下得分。

### 13 · LLM 当裁判

*原页 LLM-as-judge · 来源：Zheng 等，2023，Judging LLM-as-a-judge with MT-Bench and Chatbot Arena。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-13-LLM当裁判.png|520]]

*图 13.1 · 模型对照事先写好的量表，给回答打分。*

当回答是自由文本时，可以让另一个模型按一份评分量表（rubric）来打分。这比逐条读答案省事得多，但裁判也有偏见。==先拿人工评分校准裁判，再信任它的分数。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 回答（来自你的应用） → 量表（写好的评分标准） → **裁判（一次模型调用）** → 分数（外加理由）

**代码 · `judge.py`**

```python
from openai import OpenAI

client = OpenAI()

RUBRIC = """Grade the answer from 1 to 5.
5: correct, complete and supported by the source.
1: wrong or unsupported.
Reply with the number only."""

def judge(question, source, answer):
    r = client.chat.completions.create(
        model="gpt-4.1",
        temperature=0,
        messages=[
            {"role": "system", "content": RUBRIC},
            {"role": "user", "content":
                f"Question: {question}\n"
                f"Source: {source}\n"
                f"Answer: {answer}"},
        ],
    )
    return int(r.choices[0].message.content.strip())
```

> [!tip] 三条旁注
> - **位置偏见。** 裁判可能会偏爱第一个或第二个答案。
> - **量表要清楚。** 一次只评一件事，并把标准写出来。
> - **交换顺序。** 比较两个答案时，两种顺序各跑一遍。

**表 13.1** · *什么时候该上裁判*

| 任务 | 用裁判吗？ |
| --- | --- |
| **只有一个正确答案的标签** | 不用，精确匹配 |
| **摘要和解释** | 用，配一份量表 |
| **高风险决策** | 只配合人工复核使用 |

> [!note] 练习
> 自己给 20 个回答打分，再用裁判打一遍，统计两者一致的次数。

### 14 · 速率限制

*原页 Rate limits · 来源：OpenAI 文档，rate limits。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-14-速率限制.png|520]]

*图 14.1 · 代码里的限流器，把流量压在配额之下。*

服务商对每个账号每分钟能发多少请求、多少 token 都有上限。超限会返回错误，通常是 429 状态码。==要主动待在限额之内：把请求排队、降速，别等 API 说「不」。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 请求（来自你的应用） → **限流器（卡住每分钟上限）** → API（接收） → 429（请降速）

**代码 · `limits.py`**

```python
import time
from collections import deque

class RateLimiter:
    def __init__(self, max_calls, per_seconds=60):
        self.max_calls = max_calls
        self.per_seconds = per_seconds
        self.calls = deque()

    def wait(self):
        now = time.monotonic()
        while (self.calls and
               now - self.calls[0] > self.per_seconds):
            self.calls.popleft()
        if len(self.calls) >= self.max_calls:
            time.sleep(self.per_seconds - (now - self.calls[0]))
        self.calls.append(time.monotonic())

limiter = RateLimiter(max_calls=50)
```

> [!tip] 三条旁注
> - **读响应头。** 响应里会写明还剩多少额度。
> - **遵守 retry-after。** 响应让你等多久，就等多久。
> - **削峰。** 把流量摊平，而不是一次全砸出去。

**表 14.1** · *常见的限制*

| 限制类型 | 应对做法 |
| --- | --- |
| **每分钟请求数** | 排队，按节奏发 |
| **每分钟 token 数** | 缩短提示词或降速 |
| **每日或每月配额** | 跟踪用量，尽早告警 |

> [!note] 练习
> 查出你账号的速率上限，写一个略低于它的限流器，然后连发一批请求试试。

### 15 · 批量处理

*原页 Batch processing · 来源：OpenAI 文档，Batch API。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-15-批量处理.png|520]]

*图 15.1 · 上传一次，稍后再来收结果。*

不是每个请求都需要马上拿到答案。批量 API（Batch API）接收一个装满请求的文件，稍后返回结果——通常一天之内，价格也更低。==没人等着要的活就交给批量，比如夜里跑的标注和评测。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 任务（不急的） → JSONL 文件（一行一个请求） → **批量（稍后运行）** → 结果（按 ID 对上号）

**代码 · `batch.py`**

```python
import json
from openai import OpenAI

client = OpenAI()
reviews = {"r1": "Great battery life.",
           "r2": "Arrived broken."}

with open("batch.jsonl", "w") as f:
    for rid, text in reviews.items():
        msgs = [{"role": "user", "content":
                 "Positive or negative? " + text}]
        f.write(json.dumps({"custom_id": rid,
                            "method": "POST", "url": "/v1/chat/completions",
                            "body": {"model": "gpt-4.1-mini",
                                     "messages": msgs}}) + "\n")

up = client.files.create(
    file=open("batch.jsonl", "rb"), purpose="batch")
job = client.batches.create(input_file_id=up.id,
    endpoint="/v1/chat/completions",
    completion_window="24h")
```

> [!tip] 三条旁注
> - **自定义 ID。** 每一行都带一个 ID，结果才能对上号。
> - **顺序会变。** 结果返回的顺序可能和原来不一样。
> - **检查错误。** 有些行会失败，其他行照样成功。

**表 15.1** · *实时还是批量*

| 工作 | 方式 |
| --- | --- |
| **用户在聊天里等着** | 实时 |
| **夜里给 5 万条评论打标** | 批量 |
| **跑一个大的评测集** | 批量 |

> [!note] 练习
> 把一个离线任务（比如给旧记录打标）迁到批量 API，比较它和实时调用的成本。

---

## 第四组 · 稳稳放进生产（16–20）

### 16 · 模型路由

*原页 Model routing · 来源：OpenAI 文档，模型与延迟优化。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-16-模型路由.png|520]]

*图 16.1 · 路由器为每个请求挑一个模型。*

不是每个请求都需要最大的模型。路由器（router）把简单的请求交给又小又便宜的模型，把难的交给更强的模型。==路由规则要能用测试验证；拿不准的请求，一律交给更强的模型。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 请求（进来了） → **路由（规则）** → 小模型（简单的） → 强模型（难的）

**代码 · `router.py`**

```python
HARD_WORDS = ("compare", "analyse", "analyze", "why", "plan")

def choose_model(prompt, has_documents=False):
    text = prompt.lower()
    if has_documents or len(prompt) > 1500:
        return "gpt-4.1"
    if any(word in text for word in HARD_WORDS):
        return "gpt-4.1"
    return "gpt-4.1-mini"

print(choose_model("What are your opening hours?"))
print(choose_model("Compare these two contracts."))
```

> [!tip] 三条旁注
> - **从简单开始。** 用长度、任务类型或关键词区分就够了。
> - **记录路由。** 哪个请求由哪个模型回答，都记下来。
> - **量一下质量。** 用你的评测集检查小模型的回答。

**表 16.1** · *哪种请求交给哪个模型*

| 请求 | 模型 |
| --- | --- |
| **简短的 FAQ 问题** | 小模型 |
| **长文档或需要对比** | 强模型 |
| **小模型没通过检查** | 强模型 |

> [!note] 练习
> 手工把 50 条过去的请求分成「易」「难」，写出能对上你判断的规则，再拿另外 50 条验证。

### 17 · 提示词还是微调

*原页 Prompting or fine-tuning · 来源：OpenAI 文档，fine-tuning。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-17-提示词还是微调.png|520]]

*图 17.1 · 先试改动成本更低的办法。*

提示工程改的是你发给模型的内容；微调（fine-tuning）是拿一批「输入 + 理想输出」的示例继续训练模型。==先从提示词和示例入手，只有当某个反复出现的任务仍然做不好时，才上微调。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 提示词（改输入） → 加示例（少样本） → **微调（用示例训练）** → 评测（同一套测试集）

**代码 · `tune_data.py`**

```python
import json

# 训练数据：一行一条对话，JSONL 格式
def row(user, label):
    return {"messages": [
        {"role": "user", "content": user},
        {"role": "assistant", "content": label}]}

rows = [
    row("Charged twice for one order.", "billing"),
    row("The app closes on settings.", "bug"),
    row("How do I change my email?", "account"),
]

with open("train.jsonl", "w") as f:
    for r in rows:
        f.write(json.dumps(r) + "\n")

# 然后上传 train.jsonl，并用服务商的 API
# 创建一个微调任务。
```

> [!tip] 三条旁注
> - **数据优先。** 微调从你的示例里学，连同你的错一起学。
> - **照样要评测。** 把微调后的模型和最好的提示词放在一起比。
> - **事实类的另说。** 要加新事实，检索通常更简单。

**表 17.1** · *用提示词还是微调*

| 目标 | 先试什么 |
| --- | --- |
| **改语气或格式** | 提示词 + 示例 |
| **任务稳定、示例很多** | 微调 |
| **新出现或会变的事实** | 检索 |

> [!note] 练习
> 写下一个提示词搞不定的任务，收集 50 个优质示例，判断它们是否足够一致、能拿去训练。

### 18 · 护栏

*原页 Guardrails · 来源：OpenAI 文档，moderation。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-18-护栏.png|520]]

*图 18.1 · 模型的两侧都要设检查。*

护栏（guardrails）是在模型调用前后跑的检查。输入检查拦下不安全的请求，输出检查拦下违反规则的答案。==护栏是你自己掌控的代码，所以就算模型无视了提示词，它依然生效。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 输入（来自用户） → 输入检查（模型之前） → 模型（作答） → **输出检查（到达用户之前）**

**代码 · `guardrails.py`**

```python
import re
from openai import OpenAI

client = OpenAI()
CARD = re.compile(r"\b(?:\d[ -]?){13,16}\b")

def check_input(text):
    m = client.moderations.create(
        model="omni-moderation-latest", input=text
    )
    return not m.results[0].flagged

def check_output(text):
    # 展示答案之前，先隐藏像卡号的数字
    return CARD.sub("[card number removed]", text)

def reply(text, answer_fn):
    if not check_input(text):
        return "Sorry, I can't help with that."
    return check_output(answer_fn(text))
```

> [!tip] 三条旁注
> - **多层设防。** 提示词规则、内容审核和代码检查一起上。
> - **拒绝要说清楚。** 告诉用户这个请求为什么被拒绝。
> - **记录触发。** 回看哪些请求被拦下，用来调整检查。

**表 18.1** · *在哪儿检查*

| 风险 | 检查 |
| --- | --- |
| **不安全的请求** | 在输入端做内容审核 |
| **答案里的个人信息** | 在输出端做模式匹配 |
| **跑题的使用** | 在模型之前做主题检查 |

> [!note] 练习
> 列出你的应用绝不能给出的三个回答，为每个写一条检查，再构造一个会触发它的提示词来测试。

### 19 · 延迟预算

*原页 Latency budgets · 来源：OpenAI 文档，延迟优化。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-19-延迟预算.png|520]]

*图 19.1 · 总时间等于每一步之和。*

延迟（latency）就是用户等待的时间。它可以拆成两块：到第一个 token 的时间，以及把回答说完的时间。==给每一步定一个时间预算，实际测量它，先压缩最慢的那一步。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 检索（搜索耗时） → **首个 token（提示词处理）** → 后续回答（逐个 token） → 展示给用户（全部完成）

**代码 · `latency.py`**

```python
import time
from openai import OpenAI

client = OpenAI()

def timed_stream(prompt):
    start = time.perf_counter()
    first = None
    stream = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        stream=True,
    )
    for chunk in stream:
        if first is None and chunk.choices[0].delta.content:
            first = time.perf_counter() - start
        total = time.perf_counter() - start
    return first, total

print(timed_stream("Explain caching in one paragraph."))
```

> [!tip] 三条旁注
> - **用流式。** 流式能缩短「看到第一个字」的时间。
> - **缩短输出。** 要一段简短回答，本身就省时间。
> - **并行。** 互不依赖的调用，同一时间发出去。

**表 19.1** · *各部分慢在哪里*

| 症状 | 可能原因 |
| --- | --- |
| **首个 token 慢** | 提示词太长或服务繁忙 |
| **结尾慢** | 回答太长 |
| **模型还没开始就慢** | 检索或其他调用 |

> [!note] 练习
> 对 20 个请求测出首个 token 的时间和总耗时，给每一步写下预算，找出最慢的那一步。

### 20 · 提示词版本管理

*原页 Prompt versioning · 来源：OpenAI 文档，prompt engineering。*

![[附件/2027-01-02-20个LLM工程概念-中文图解-译文/fig-20-提示词版本管理.png|520]]

*图 20.1 · 每一次提示词改动，都要被测试和记录。*

提示词对行为的影响不亚于代码。把它们放进文件、纳入版本控制，并记录每个答案出自哪个版本。==当答案发生变化时，你应该能查出是哪一个提示词改了。==

> [!abstract] 图解流程（加粗 = 当前步骤）
> 编辑（提示词文件） → **评测（同一批用例）** → 发布（新版本） → 记录（每个答案的版本）

**代码 · `prompts.py`**

```python
import hashlib
from pathlib import Path

def load_prompt(name):
    text = Path(f"prompts/{name}.txt").read_text()
    version = hashlib.sha256(text.encode()).hexdigest()[:8]
    return text, version

system, version = load_prompt("support_v3")

def log_answer(question, answer, version):
    print({"prompt_version": version,
           "question": question,
           "answer": answer})
```

> [!tip] 三条旁注
> - **给版本起名。** 在日志里写版本号或哈希值。
> - **改动必测。** 发布新提示词之前，先跑评测集。
> - **留好退路。** 上一个好版本要随时能恢复。

**表 20.1** · *这 20 个概念的四周计划*

| 周次 | 学习内容 |
| --- | --- |
| **1** | 第 1–5 页：token、角色、采样、示例、流式 |
| **2** | 第 6–11 页：嵌入、切块、搜索、重排、引用 |
| **3** | 第 12–15 页：评测、裁判、速率限制、批量 |
| **4** | 第 16–20 页：路由、微调、护栏、延迟、版本 |

> [!note] 练习
> 把你的主提示词放进文件，每条答案都记下它的版本；改一行，然后跑一遍评测集。

## 附一 · 术语速查表

| 英文 | 中文 | 一句人话 |
| --- | --- | --- |
| `token` | **词元** | 模型读写的最小单位，大致是一个词或半个词；要花钱、占窗口 |
| `context window` | **上下文窗口** | 一次请求能装下的 token 上限，输入和回答共用 |
| `system / user / assistant` | **消息角色** | 定规则 / 提任务 / 存历史，API 无状态，历史每轮都要重发 |
| `temperature` | **温度** | 让概率分布更陡（更稳）或更平（更活）的旋钮 |
| `few-shot prompting` | **少样本提示** | 在提示词里先放几个做好的示例，再让模型照着做 |
| `streaming` | **流式输出** | 答案切成小块陆续返回，先看到字不等于先做完 |
| `embedding` | **嵌入** | 把一段文本压成一串数字，含义近的向量方向也近 |
| `chunk` | **切块** | 把长文档切成能单独讲通、又能被检索的小段 |
| `vector search` | **向量搜索** | 用问题向量找最接近的块（近邻检索） |
| `RRF` | **倒数排名融合** | 按名次而不是按分数合并多路搜索结果 |
| `reranker` | **重排模型** | 拿问题和候选段落逐一打分、重新排序的模型 |
| `grounding / citation` | **依据 / 引用** | 回答只建立在给定资料上，并标出用到哪一段 |
| `eval set` | **评测集** | 固定的输入清单 + 固定的打分方式 |
| `LLM-as-judge` | **LLM 裁判** | 让另一个模型按量表给回答打分，需人工校准 |
| `rate limit / 429` | **速率限制 / 429** | 每分钟请求数、token 数的配额，超了返回 429 |
| `Batch API` | **批量 API** | 上传请求文件、稍后取结果，更便宜但不实时 |
| `router` | **路由器** | 按规则给每个请求挑模型：小的便宜，强的靠谱 |
| `fine-tuning` | **微调** | 拿一批输入加理想输出的示例继续训练模型 |
| `guardrail` | **护栏** | 模型之外用代码做的输入、输出检查 |
| `latency / TTFT` | **延迟 / 首 token 时间** | 用户等多久；把时间拆成几段分别测量才有得优化 |
| `prompt versioning` | **提示词版本管理** | 提示词进文件、进版本控制，答案可追溯到版本 |

## 附二 · 四周学习路线

| 周次 | 学哪几页 | 学完能做什么 |
| --- | --- | --- |
| 第 1 周 | 01–05 | 能写出稳定、格式一致的提示词与对话消息，并用流式改善等待体验 |
| 第 2 周 | 06–11 | 能把一份文档做成可检索、可引用、可核对出处的问答 |
| 第 3 周 | 12–15 | 能搭一套固定评测集、给自由文本打分，并把请求量稳定压在配额内 |
| 第 4 周 | 16–20 | 能按难度分流模型、判断何时微调，并在上线前装好护栏、延迟预算和版本记录 |

## 附三 · 出处与说明

- 原帖：<https://x.com/cyrilXBT/status/2138704861206331433>（@cyrilXBT，2026-12-31）
- 中文重制图版：20 张 2160×2880 PNG，存放于本库 `附件/2027-01-02-20个LLM工程概念-中文图解-译文/`；每节开头已以宽 520 嵌入对应整页，点击可放大
- 文字为中文重制（非逐字直译），每页要点高亮、旁注、对照表、练习均与图版一一对应
- 代码段与原帖一致，注释已汉化；运行需按页内说明安装对应依赖（如 `tiktoken`、`openai`、`sentence-transformers`）
- 署名保留原作者 @cyrilXBT，仅供学习与阅读
