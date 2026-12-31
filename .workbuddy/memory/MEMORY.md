# 海外捕捞库 — 项目约定

- GitHub 备份 push 遇到 127.0.0.1:7890 代理未开时，自行处理本机 VPN，规则（2026-12-31 用户指示）：
  - 若 iKuuuVPN **本来就在运行**：直接用代理推送，**推完不要关闭它**（保持原状）。
  - 若 iKuuuVPN **未运行**：启动 `D:\daily\ikuuu_vpn\iKuuuVPN.exe`（桌面有 iKuuuVPN.lnk）→ 等 127.0.0.1:7890 开始监听 → push → 推完关闭 VPN（`taskkill /IM iKuuuVPN.exe /F`，必要时连同 iKuuuVPNCore.exe）。
- push 命令必须带代理环境变量（GCM 令牌刷新不读 http.proxy）：`HTTPS_PROXY=http://127.0.0.1:7890 HTTP_PROXY=http://127.0.0.1:7890 ALL_PROXY=http://127.0.0.1:7890 git push origin main`
- 远端 origin 旧地址 https://github.com/qinguan003-collab/-.git 会自动重定向到 https://github.com/qinguan003-collab/found.git。
