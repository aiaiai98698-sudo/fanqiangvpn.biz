# 翻墙VPN (FanQiang VPN) — Clear Network Observatory

> **正式域名**：[https://fanqiangvpn.biz](https://fanqiangvpn.biz) · **研究定位**：VPN 知识中心 + 机场品牌研究数据库 + 消费决策平台

[![Astro](https://img.shields.io/badge/Astro-5.3-BC52EE?logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Pagefind](https://img.shields.io/badge/Search-Pagefind-16A34A)](https://pagefind.app/)
[![Static Deploy](https://img.shields.io/badge/Deploy-Apache%20Static-D22128?logo=apache&logoColor=white)](./public/.htaccess)

**FanQiang VPN（翻墙VPN）** 是一个采用 **Clear Network Observatory（纯白网络观测站）** 视觉风格构建的中文 VPN 科普、机场品牌数据库、六大平台代理客户端百科与客观消费决策研究平台。全站以静态 HTML（SSG）输出，兼顾 Google / Bing / 百度搜索引擎抓取规范与生成式搜索（GEO/AEO）可检索性。

---

## 核心架构与内容体系

全站共构建 **102 个静态 HTML 页面**（其中 100 个可索引规范页面纳入 XML Sitemap）：

| 模块 | 路径 | 内容与职责 |
| --- | --- | --- |
| **Knowledge Center 知识中心** | `/vpn/` · `/wiki/` · `/diagnostics/` · `/clients/` | VPN 科普、免费与付费区别、OpenWrt 软路由指南、IEPL/IPLC 与 VLESS/Trojan 协议百科、DNS 泄漏与订阅故障诊断、24 款六大平台代理客户端档案 |
| **Research Database 研究数据库** | `/brands/` · `/reviews/` | 33 家机场品牌结构化档案（123 档在售共享套餐）、基础设施与可用性矩阵图表、9 篇万字级品牌深度评测 |
| **Decision Center 消费决策中心** | `/airports/` · `/compare/` · `/pricing/` · `/tools/` | 性价比与 AI 解锁推荐、4 篇同口径横向对比（光速云 vs 暮光/飞猫云/唯兔云/隐形人）、月付/年付/一次性榜单、交互式每 GB 成本与预算匹配计算器 |
| **E-E-A-T 与站点透明度** | `/about/` · `/methodology/` · `/sitemap/` · `/search/` | 编辑独立性与商业披露、五级证据分类标准（`brand_official` / `user_provided` / `editorial` / `pending_verification` / `historical`）、Pagefind 全站离线检索 |

---

## 技术栈

- **框架**：Astro 5（`trailingSlash: 'always'`，纯静态目录输出）+ TypeScript + Markdown / MDX + Content Collections
- **站内搜索**：[Pagefind](https://pagefind.app/)（中文分词与静态索引）
- **SEO / GEO 基础设施**：
  - `@astrojs/sitemap` 自动生成 `sitemap-index.xml` / `sitemap-0.xml`（自动过滤 `/search/` 与 `/404`）
  - `@astrojs/rss` 生成 `rss.xml`
  - 统一 `SEOHead.astro` 输出自指 HTTPS Canonical、Open Graph、Twitter Card、多平台站长验证环境变量插槽及 `Organization` / `BreadcrumbList` / `Article` / `FAQPage` / `SoftwareApplication` / `ItemList` / `WebSite` 结构化数据
- **部署配置**：Apache 静态托管（`public/.htaccess` 内置 HTTPS 与非 `www` 301 重定向、`ErrorDocument 404 /404.html`、Gzip 压缩与静态资源缓存）

---

## 目录结构

```text
├── astro.config.mjs          # Astro、Sitemap 与尾斜杠配置
├── public/
│   ├── .htaccess             # Apache HTTPS/301/404/缓存规则
│   ├── robots.txt            # 爬虫抓取与 Sitemap 声明
│   └── avatar.webp           # 站点图标与 OG 图像
├── src/
│   ├── config/               # 站点全局配置与商业披露参数
│   ├── content/              # Markdown/MDX 内容集合（pillars, guides, reviews, compare, wiki, diagnostics）
│   ├── data/                 # 33 家品牌、24 款客户端、协议与风险结构化数据库
│   ├── components/           # SEOHead, Header, Footer, FAQ, 图表与交互工具组件
│   ├── layouts/              # BaseLayout, ArticleLayout
│   ├── pages/                # 全站静态与动态路由
│   └── utils/                # 定价折算与工具函数
├── scripts/                  # 数据校验、内容深度审计、内链图谱与上线前 SEO 严格验证脚本
├── tests/                    # Vitest 单元测试
└── reports/                  # 本地审计进度与质量报告输出
```

---

## 本地开发与自动化质量门禁

```bash
# 安装依赖
npm install

# 本地开发预览
npm run dev

# 构建静态站点并生成 Pagefind 索引（输出至 dist/）
npm run build

# 全量基础测试（数据校验 + Vitest + astro check/tsc + 构建 + 内容/SEO/内链/搜索测试）
npm run test:all
```

### 严格分级与全站联合审计命令

```bash
# 一级 / 二级 / 三级专题万字正文严格审计
node scripts/audit-pillar-content.mjs --strict
node scripts/audit-secondary-content.mjs --strict
node scripts/audit-third-level-content.mjs --strict

# 全站 URL 资产、站内链接图谱、BFS 点击深度与深度缺口联合审计
node scripts/audit-site-content-links.mjs --strict

# 上线前搜索引擎 SEO 基础设施严格验证
node scripts/audit-prelaunch-seo.mjs --strict
```

---

## 站长验证环境变量（可选）

构建生产包前按需配置以下环境变量，即可在 `SEOHead.astro` 自动注入对应验证 `<meta>`（未配置时不输出任何占位符）：

- `PUBLIC_GOOGLE_SITE_VERIFICATION`
- `PUBLIC_BING_SITE_VERIFICATION`
- `PUBLIC_BAIDU_SITE_VERIFICATION`
- `PUBLIC_SHENMA_SITE_VERIFICATION`

---

## 商业披露与联系

- **官方 Telegram**：[@XXFF555333](https://t.me/XXFF555333)
- **数据与评测说明**：本站商业推荐顺序不等同于独立性能排名，所有测速参考样本均明确标注来源与非晚高峰证据等级，历史归档品牌不参与当前在售排行。
