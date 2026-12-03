# IndexNow 主动推送说明（fanqiangvpn.biz）

1. 在 Bing Webmaster Tools 生成你的 IndexNow Key，并将 `<KEY>.txt` 放入 `public/` 目录后重新构建部署。
2. 设置环境变量 `$env:INDEXNOW_KEY = "<your-key>"`，运行 `powershell -File scripts/indexnow/submit.ps1`。
3. 注意：IndexNow 返回 HTTP 200/202 仅代表“API 接受提交”，不代表搜索引擎已完成抓取或正式收录排名。
