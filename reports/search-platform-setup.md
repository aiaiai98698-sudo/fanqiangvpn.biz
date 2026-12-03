# 搜索平台接入与人工上线操作清单

> 状态说明：当前所有本地技术底座（Canonical、Sitemap、Robots、Schema、Apache 301/404 规则、IndexNow 脚本与验证 Meta 环境变量插槽）均已就绪；以下操作需站长在生产部署后通过官方控制台人工执行。

## 1. 部署至生产 Apache 服务器
- 将 `dist/` 目录全量上传至生产站点根目录（确保包含隐藏文件 `dist/.htaccess`）。
- 线上验证关键地址返回正确 HTTP 状态码：
  - `https://fanqiangvpn.biz/` -> `200 OK`
  - `http://www.fanqiangvpn.biz/` -> `301` 跳转 `https://fanqiangvpn.biz/`
  - `https://fanqiangvpn.biz/robots.txt` -> `200 OK`
  - `https://fanqiangvpn.biz/sitemap-index.xml` 与 `sitemap-0.xml` -> `200 OK` (`application/xml`)
  - `https://fanqiangvpn.biz/non-existent-page/` -> `404 Not Found`

## 2. 站长平台所有权验证与 Sitemap 提交
本项目 `src/components/SEOHead.astro` 已预留四个可选环境变量（构建前设置即可注入对应 `<meta>` 验证标签，未设置时不输出占位符）：
- **Google Search Console**（https://search.google.com/search-console）：
  - 环境变量：`PUBLIC_GOOGLE_SITE_VERIFICATION`（或使用域名 DNS TXT 验证）
  - 提交 Sitemap：`https://fanqiangvpn.biz/sitemap-index.xml`
- **Bing Webmaster Tools**（https://www.bing.com/webmasters）：
  - 环境变量：`PUBLIC_BING_SITE_VERIFICATION`（`msvalidate.01`）
  - 提交 Sitemap：`https://fanqiangvpn.biz/sitemap-index.xml`
  - 可选 IndexNow 推送：上线确认 `200 OK` 后再按 [scripts/indexnow/README.md](file:///c:/Users/Pro%20User/Desktop/fanqiangvpn.biz/scripts/indexnow/README.md) 运行 `scripts/indexnow/submit.ps1`。
- **百度搜索资源平台**（https://ziyuan.baidu.com）：
  - 环境变量：`PUBLIC_BAIDU_SITE_VERIFICATION`
  - 提交 Sitemap：`https://fanqiangvpn.biz/sitemap-index.xml`
- **神马站长平台**（以平台当下实际可用入口为准）：
  - 环境变量：`PUBLIC_SHENMA_SITE_VERIFICATION`（仅在平台明确提供该字段时填入）
