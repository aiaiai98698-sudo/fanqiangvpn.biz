# DEPLOYMENT — Apache 静态部署规范

- 构建命令：`npm run build`（执行 `astro build` 并生成 `dist/pagefind/` 索引）
- 运行时要求：纯静态 HTML/CSS/JS，无 Node.js 运行时依赖
- Apache 配置：`public/.htaccess` 自动复制到 `dist/.htaccess`，包含：
  - HTTPS 与规范域名跳转（`fanqiangvpn.biz`）
  - `DirectoryIndex index.html`
  - 真实 `404.html` 状态码（`ErrorDocument 404 /404.html`，禁止将 404 重写为首页 200）
  - Gzip/Brotli 压缩、静态资源缓存与 Pagefind `.pf_*` MIME 类型支持
- Google Search Console / Bing Webmaster Tools / IndexNow 验证与提交位说明见 `scripts/indexnow/`。
