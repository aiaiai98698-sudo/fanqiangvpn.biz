# 上线前 SEO 基础设施基线与风险核验报告

- 正式主域名：`https://fanqiangvpn.biz`
- 架构与包管理器：Astro 5 + TypeScript + Content Collections + Pagefind + `@astrojs/sitemap` + `@astrojs/rss`（npm）
- 部署环境：Apache 静态托管（`dist/` + `dist/.htaccess`）
- 上线状态判定：`local-pass`（本地全量构建与五重严格审计已通过，尚未部署至生产服务器与站长平台）

## 基线核验结果

1. **URL 与域名规范**：全站 102 个静态 HTML 页面均使用 `https://fanqiangvpn.biz` 绝对 HTTPS Canonical（带尾斜杠，`/404.html` 除外），无测试域名或 `jichangvpn.club` / `jichangcha` 残留。
2. **Sitemap / Robots / RSS**：`dist/robots.txt` 允许 `/` 并声明 `Sitemap: https://fanqiangvpn.biz/sitemap-index.xml`；`dist/sitemap-0.xml` 收录 100 个可索引规范 URL（已排除 `/search/` 与 `/404.html`）；`dist/rss.xml` 正常生成。
3. **SEO Head & Schema**：每页均输出唯一 `<title>`、`<meta name="description">`、单一 `<h1>`、Open Graph（含 `og:image`）、Twitter Card 与合法 JSON-LD；搜索平台验证 Meta 通过环境变量按需注入，未写入任何假占位符。
