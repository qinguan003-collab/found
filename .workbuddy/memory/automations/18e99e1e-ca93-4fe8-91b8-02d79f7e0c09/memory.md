# 自动化执行记录：Obsidian 库备份推送 GitHub

## 2026-12-19 21:59
- 检测到 5 个新增未跟踪文件（4 篇 12-19 采集/报告笔记 + 1 个 .workbuddy 自动化记忆文件），执行 add -A 并提交。
- 提交成功：74283fe `vault backup: 2026-12-19 21:59`（main 分支）。
- push 失败：两次均报 `Failed to connect to github.com:443 over proxy 127.0.0.1`（exit 128）。检查发现 127.0.0.1:7890 无进程监听（netstat 无结果，curl 经代理 HTTP 000）。
- 本地状态：main 领先 origin/main 2 个提交（74283fe、4618661），待代理恢复后下次运行会补推。
- 备注：.workbuddy/ 未被 .gitignore 忽略，按指令未修改 .gitignore，因此自动化记忆文件也被一并提交入库。

## 2026-12-19 22:39（用户说「重启」后重跑）
- 代理已恢复：127.0.0.1:7890 由 PID 24752 监听，curl 经代理访问 github.com 返回 200。
- 发现另一并行定时任务已在 22:39 提交并推送 d85d1f7；本任务补提交剩余改动（另一任务记忆文件）为 fc4986d。
- push 成功：d85d1f7..fc4986d main -> main，本地与 origin/main 已对齐，无欠推提交。
- 远端提示仓库已更名为 qinguan003-collab/found.git（旧地址 -.git 自动重定向，push 正常）。后续可考虑执行 git remote set-url origin 换新地址（需用户确认）。

## 2026-12-21 08:27
- 检测到 5 项改动（2 个已修改：12-20 日志与另一自动化记忆；3 个新增 12-20 采集/报告笔记），add -A 后提交 98c56c0 `vault backup: 2026-12-21 08:27`。
- push 失败（exit 128）：代理 127.0.0.1:7890 无监听（netstat 无结果 / curl 经代理 HTTP 000），直连 github.com 也失败（21069ms 超时）。未重试成功。
- 本地状态：main 领先 origin/main 1 个提交（98c56c0），下次代理恢复后补推。

## 2026-12-21 09:42（用户授权自行启停 VPN 后补推）
- 用户授权：需要代理时自行启动 `D:\daily\ikuuu_vpn\iKuuuVPN.exe`，用完关闭（已写入用户级 MEMORY.md）。
- 启动后 iKuuuVPNCore 监听 127.0.0.1:7890，curl 经代理访问 github.com 返回 200。
- 提交 2491b2b `vault backup: 2026-12-21 09:42`（含 12-20-report-pm、12-21-morning 等），push 成功：f39e87c..2491b2b main -> main，本地与 origin/main 已对齐。
- 用后已结束 iKuuuVPN / iKuuuVPNCore 进程，7890 端口确认释放。
- 远端仍提示仓库已迁至 qinguan003-collab/found.git（旧地址重定向可用）。

## 2026-12-21 21:30
- 检测到改动：新增 2026-12/ 下 Anthropic 提示词工程互动教程相关 4 个文件 + 捕捞结果/2026-12/2026-12-21-report-pm.md，共 5 项。
- 提交 667e405 `vault backup: 2026-12-21 21:30`；push 一次成功（6dd8409..667e405），代理可用无需启动 VPN。
- 本地与 origin/main 已对齐（0/0），远端仍提示仓库已迁至 found.git。

## 2026-12-22 21:30
- 检测到改动：1 个已修改（另一自动化 d02f28cb 记忆文件）+ 2 个新增（2026-12-22-evening.md、2026-12-22-report-pm.md），共 3 项。
- 提交 604f635 `vault backup: 2026-12-22 21:30`；push 一次成功（654a6d3..604f635），代理可用无需启动 VPN。
- 本地与 origin/main 已对齐（0/0），远端仍提示仓库已迁至 found.git。

## 2026-12-23 21:30
- 检测到改动 6 项：1 个已修改（另一自动化 d02f28cb 记忆文件）+ 5 个新增（2026-12/ 下 12-23 函数分布图 .miora/.png、捕捞结果 12-23 evening/report-pm/面试录音复盘）。
- 提交 7e5c3c3 `vault backup: 2026-12-23 21:30`。
- 首次 push 失败：GCM 刷新 token 超时（dial tcp 57.155.223.240:443），但代理监听正常（PID 4108），curl 经代理 200。
- 带 HTTP(S)_PROXY 环境变量重试成功：de1d73d..7e5c3c3 main -> main（另有一并行任务 13:00 提交 de1d73d 已在远端）。
- 已 fetch 核对：origin/main 与本地 0/0，工作区干净。远端仍提示仓库更名为 found.git。

## 2026-12-25 09:00
- 检测到 4 项改动：1 个已修改（另一自动化 d02f28cb 记忆文件）+ 3 个新增（12-25 evening、report-am、report-pm）。
- 提交 58588b9 `vault backup: 2026-12-25 09:00`；push 一次成功（7e5c3c3..58588b9，一并补推了并行任务 08:47 的提交 0d10e55），代理可用无需启动 VPN。
- fetch 核对：本地与 origin/main 0/0 对齐，工作区干净。远端仍提示仓库已迁至 found.git。

## 2026-12-25 21:36
- 检测到 5 项改动：3 个已修改（另一自动化 d02f28cb 记忆、12-25 evening、12-25 report-pm）+ 2 个新增（12-25 report-pm-早间补跑、12-25 面试补漏-我不会的知识点）。
- 提交 803518b `vault backup: 2026-12-25 21:36`；push 一次成功（6da7127..803518b），代理监听正常（PID 35540），无需启动 VPN。
- fetch 核对：main 与 origin/main 0/0 对齐，工作区干净。远端仍提示仓库已迁至 found.git。

## 2026-12-25 21:37（紧接上一条的重复触发）
- 仅 1 项改动：本自动化记忆文件自身（上一轮写入的记录）。
- 提交 1f518c9 `vault backup: 2026-12-25 21:37`；push 一次成功（803518b..1f518c9）。
- fetch 核对：main 与 origin/main 0/0 对齐。远端仍提示仓库已迁至 found.git。

## 2026-12-26 21:30
- 检测到 3 项改动：1 个已修改（另一自动化 d02f28cb 记忆）+ 2 个新增（12-26 evening、report-pm）。
- 提交 77d88a4 `vault backup: 2026-12-26 21:30`。
- 首次 push 失败：GCM token 刷新超时（TLS handshake timeout）+ Invalid username or token。代理监听正常（PID 25716），curl 经代理 200。
- 带 HTTPS_PROXY/HTTP_PROXY=http://127.0.0.1:7890 环境变量重试成功：b83f8c1..77d88a4 main -> main（并行任务 13:00 提交 b83f8c1 一并推送/已在远端）。
- fetch 核对：main 与 origin/main 0/0，工作区干净。远端仍提示已迁至 found.git。

## 2026-12-27 21:30
- 检测到 3 项改动：1 个已修改（另一自动化 d02f28cb 记忆）+ 2 个新增（12-27 evening、report-pm）。
- 提交 e87f59c `vault backup: 2026-12-27 21:30`；push 一次成功（77d88a4..e87f59c），代理可用无需启动 VPN。
- fetch 核对：main 与 origin/main 0/0 对齐，工作区干净。远端仍提示仓库已迁至 found.git。

## 2026-12-28 21:30
- 检测到 4 项改动：1 个已修改（另一自动化 d02f28cb 记忆）+ 3 个新增（2026-12/2026-12-28-游戏测试面试复盘.md、捕捞结果/2026-12/2026-12-28-evening.md、2026-12-28-report-pm.md）。
- 提交 64b394f `vault backup: 2026-12-28 21:30`；push 一次成功（748aaa0..64b394f），代理可用无需启动 VPN。
- fetch 核对：main 与 origin/main 0/0 对齐，工作区干净。远端仍提示已迁至 found.git。

## 2026-12-30 08:28
- 检测到 8 项改动：1 个已修改（另一自动化 d02f28cb 记忆）+ 7 个新增（2026-12/2026-12-29-iOS-Obsidian-Git自动拉取配置步骤.md、根目录面试宝典 4 个文件、捕捞结果 12-29 evening/report-pm）。
- 提交 c0aefbc `vault backup: 2026-12-30 08:28`。
- 首次 push 失败：代理 127.0.0.1:7890 无监听；按授权启动 iKuuuVPN 后 7890 仍未监听，但直连 curl github.com 返回 200（VPN TUN 模式）。
- 用 `git -c http.proxy= -c https.proxy= push origin main` 绕过失效代理重试成功：38e1335..c0aefbc main -> main（并行任务 38e1335 一并推送）。
- 状态核对：main 与 origin/main 0/0 对齐（fetch 因死代理失败，以 push 结果和 rev-list 为准）。远端仍提示已迁至 found.git。
- 收尾：已关闭 iKuuuVPN 界面进程；iKuuuVPNCore/HelperService 为系统服务，无管理员权限未停掉。

## 2026-12-30 21:30
- 检测到 3 项改动：1 个已修改（另一自动化 d02f28cb 记忆）+ 2 个新增（捕捞结果 12-30 evening、report-pm）。
- 提交 77ac125 `vault backup: 2026-12-30 21:30`。
- push 两次均失败（exit 128）：代理 127.0.0.1:7890 无监听，直连 github.com 也超时（curl 000）；经授权启动 iKuuuVPN 后 7890 仍未监听、直连仍未通，用后已关闭界面进程（Core 为系统服务未停掉）。
- 本地状态：main 领先 origin/main 3 个提交（77ac125、2bcd63a、2f6af3c），工作区干净，待网络恢复后补推。
- 用户补充规则（2026-12-31）：「下次这种问题自行开 VPN 解决」——push 遇网络失败时必须自行启动 D:\daily\ikuuu_vpn\iKuuuVPN.exe 并设法连上（若未自动连接，用界面点「连接」），连通后完成 push，用完关闭所启动的界面进程，不要只报失败。

## 2027-01-02 08:57
- 检测到新增目录 捕捞结果/2027-01/ 下 3 个文件（12-... 实为 2027-01-02 evening、report-am、report-pm），add -A 提交。
- 提交 538b1c2 `vault backup: 2027-01-02 08:57`；push 一次成功（e49ed4b..538b1c2），代理 PID 25860 本来已在监听（无需启动/关闭 VPN）。
- 核对：origin/main 与 main 0/0 对齐，工作区干净。远端仍提示已迁至 found.git。

## 2027-01-02 21:42
- 检测到大量改动（89 个文件）：新增 LLM 工程译文/Agent 技能等笔记、Claude官方文档汉化/ 目录、附件图片，以及若干文件移动（旧路径删除、根目录新增）。
- 提交 e47a449 `vault backup: 2027-01-02 21:42`；push 一次成功（d525f6d..e47a449，带 HTTPS_PROXY=127.0.0.1:7890 环境变量），代理本来已可用，无需启动 VPN。
- fetch 核对：main 与 origin/main 0/0 对齐。提交后工作区又出现新的文件移动改动（捕捞结果/2027-01/ 3 篇汉化笔记移至根目录），留待下次运行提交。远端仍提示已迁至 found.git。
