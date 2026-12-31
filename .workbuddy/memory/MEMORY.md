# 海外捕捞库 — 项目约定

- GitHub 备份 push 时若 127.0.0.1:7890 代理未开，自行启动本机 VPN：`D:\daily\ikuuu_vpn\iKuuuVPN.exe`（桌面快捷方式 iKuuuVPN.lnk），等 7890 端口监听后再推。（2026-12-31 用户指示）
- push 命令必须带代理环境变量（GCM 令牌刷新不读 http.proxy）：`HTTPS_PROXY=http://127.0.0.1:7890 HTTP_PROXY=http://127.0.0.1:7890 ALL_PROXY=http://127.0.0.1:7890 git push origin main`
- 远端 origin 旧地址 https://github.com/qinguan003-collab/-.git 会自动重定向到 https://github.com/qinguan003-collab/found.git。
