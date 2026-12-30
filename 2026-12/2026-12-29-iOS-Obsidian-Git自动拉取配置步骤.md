# iOS Obsidian + Git 插件：每次打开自动拉取的正确配置步骤

> 一句话本质：手机端没有真正的 Git，插件靠 JavaScript 仿制版要一次把仓库搬进内存，所以「新建空库 → 整库克隆 → 只开启动拉取」是最稳的路线；不要在原库上一点点补配置。
> 实测环境：库 `D:\Obsidian_Rag\海外捕捞`（13 MB / 106 文件 / 1 张图片），远端 `https://github.com/qinguan003-collab/found.git`，分支 `main`，账号 `qinguan003-collab`，插件 obsidian-git 2.45.0（iOS）。

## 阶段 0：电脑端清场（先验前提）

```bash
git -C "D:/Obsidian_Rag/海外捕捞" add -A
git -C "D:/Obsidian_Rag/海外捕捞" commit -m "验证前基线"
git -C "D:/Obsidian_Rag/海外捕捞" push
```

在 `.gitignore` 追加两行后再提交推送一次（防止两端插件设置互相覆盖）：

```
.obsidian/plugins/obsidian-git/data.json
.obsidian/plugins/*/data.json
```

确认远端只有一个分支：`git ls-remote --heads https://github.com/qinguan003-collab/found.git` → `refs/heads/main`（**没有 master**）。

## 阶段 1：GitHub 办个人访问令牌（PAT）

1. 打开 `https://github.com/settings/personal-access-tokens/new`（走 Settings → Developer settings → Personal access tokens → **细粒度令牌**，不是 OAuth Apps，也不是 Tokens（经典））
2. 填写：
   - Token name：`obsidian-iphone`
   - Expiration：90 天或 1 年
   - Resource owner：`qinguan003-collab`
   - Repository access：**Only select repositories** → 勾选笔记仓库（`found`，旧名 `-`）
   - Repository permissions → **Contents**：**Read and write**
3. 点 Generate token，**立刻复制 `github_pat_...` 开头的整串**（只显示一次）

## 阶段 2：手机新建空库

1. Obsidian → 新建库，**存到「我的 iPhone」，不要选「存储到 iCloud」**
2. 设置 → 社区插件 → 安装并启用 `Git`
3. 进 Git 设置 → **Identity**：
   - `Username on your Git server`：`qinguan003-collab`
   - `Git server password or access token` → 点「链接...」→ 弹「添加密钥」→ ID 填 `obsidian-iphone`，密钥值粘贴 `github_pat_...`（弹窗里的 `sk-...` 只是通用示例，不用管）→ 保存
4. **Identity** 里的 `Repository author name` / `Repository author email` 先可填，克隆后还会再填一次

## 阶段 3：把远端整库克隆进空库根目录

1. 打开一篇笔记，**在笔记顶部下拉**（这就是 iOS 打开命令面板的方式）→ 输入 `Git: Clone an existing remote repo`
2. 弹窗逐项：
   - `Remote URL`：`https://github.com/qinguan003-collab/found.git`（必须 `.git` 结尾）
   - `Destination folder`：留空
   - ✅ 勾选 `Clone into the vault root`
   - `Clone depth`：留空（完整历史）
   - `Does the remote repository contain .obsidian at its root?` → 选 **`Yes`**
   - 勾选 `Delete my local .obsidian folder, including all settings and plugins, before cloning.`
   - 按钮变成 **`Delete settings and clone`** → 点它
3. 看到 `Cloned new repo.` 后，**从后台彻底划掉 Obsidian 并重新打开**，进入这个库（此时才会刷新出 106 个文件）

> 关键原理：`src/ui/modals/cloneModal.ts` 里 `submit.disabled` 条件是「勾了根目录 && (`Choose an answer` 未选 || 未勾删除本地 .obsidian)」，所以上一步两个选择缺一个，Clone 按钮就是灰的、点了没反应。

## 阶段 4：克隆后收尾

1. 因为本地 `.obsidian` 被远端替换，回 **Identity** 重新链接 `obsidian-iphone` 密钥（密钥在 iPhone 系统钥匙串里，不用重办令牌），补填 `Repository author name` / `email`
2. 点 **Sync** → **Pull** 组 → 打开 **`Pull on startup`**（不在 `Automatic` 页；`Automatic` 只管定时间隔，先别开）
3. 手动跑一次 `Git: Pull`，能拉到远端最新提交即全链路通

## 阶段 5：验证「每次进入自动拉取」

1. 电脑端在库根新建 `验证-自动拉取.txt`，写一行 `电脑端 18:10 放的标记`，commit + push
2. 手机端**从后台彻底划掉 Obsidian**（不划掉只是挂起，不会触发启动事件），重开
3. 文件自动出现且内容一致 → ✅；没出现/卡启动画面/闪退 → ❌ 直接换 GitSync 或 Working Copy
4. 重复 3–5 次；再用你 12:00 / 21:00 定时任务推送的新文件做真实压力测试
5. 防丢数据验证：手机端改 `验证-自动拉取.txt` 但不提交，电脑端改同一文件 push，手机重开——若电脑端改动被静默覆盖，说明触发 issue #1191，立即停用手机端 Git 插件
6. 验完删掉测试文件并 push

## 本次踩坑对照（❌ / ✅）

| 现象 | 原因 | 正确做法 |
|---|---|---|
| `would be an invalid git reference` | 把 `.../found/tree/main/捕捞结果/2026-12` 这种网页文件夹链接填进了分支/URL | URL 只填 `https://github.com/qinguan003-collab/found.git`，分支只填 `main`，设置页里根本没有 Remote URL/Branch 字段，要走命令面板 |
| 在 Git 设置主页找不到仓库地址 | 2.45.0 改版拆成 8 个子页 | 远端走 `Git: Edit remotes` / `Git: Set upstream branch` / `Git: Clone an existing remote repo` |
| 密钥框显示 `sk-...`，我的是 `github_pat_...` | 系统密钥串弹窗的通用占位符 | 原样粘贴 GitHub 令牌，插件不校验前缀 |
| `No upstream branch is set. Please select one.` | 本地库没绑定远端和上游分支 | 选/建远端 `origin` → 填 `.git` URL → 选 `origin/main` |
| `Could not find master.` | 远端只有 `main`，没有 `master` | 一律用 `main`；否则直接重克隆对齐 |
| 找不到命令面板 | 手机端不是按钮 | 笔记顶部下拉，默认打开命令面板 |
| 点了 `Clone` 没反应 | `Choose an answer` 没选 Yes / 没勾删除本地 `.obsidian` | 先选 Yes → 勾确认 → 按钮变 `Delete settings and clone` 再点 |
| 想直接在当前库里克隆 | 弹窗是在库内建子文件夹（库套库） | 先新建空库，再勾 `Clone into the vault root` |
| 克隆完只显示「11」 | `.obsidian` 被替换，UI 未重载 | 彻底划掉 App 重开 |

## 兜底方案

若手机端 clone 闪退或 Git 插件消失（iOS 上有同类案例）：电脑上把 `D:\Obsidian_Rag\海外捕捞` 整个文件夹（**必须包含隐藏的 `.git` 目录**）打包 zip → 传到手机「文件」App 解压到 Obsidian 目录 → Obsidian 打开该文件夹当库 → 只需配 Git 插件 URL、令牌、作者。直接从 GitHub 下载 zip 不行，因为不含 `.git`。

## 源码依据

- `Vinzent03/obsidian-git` `src/ui/modals/cloneModal.ts`：`submit.disabled` 与 `Delete settings and clone` 逻辑
- 本机 `D:\Obsidian_Rag\海外捕捞\.obsidian\plugins\obsidian-git\main.js`：`InvalidRefNameError`（`Could not find` / `would be an invalid git reference`）、`SecretComponent`（密钥串）、`isPullRemoteSet()`（No upstream branch）、`Pull on startup` 位于 Sync → Pull 组
