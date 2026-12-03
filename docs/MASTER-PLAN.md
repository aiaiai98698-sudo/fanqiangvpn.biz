# Antigravity V7.0 — FanQiang VPN 全站建设总规范 (MASTER-PLAN)

## 01. 项目正式配置
- 正式域名：`https://fanqiangvpn.biz`
- 中文品牌：翻墙VPN
- 英文品牌：FanQiang VPN
- 第一主推品牌：光速云
- 推广链接：`https://sahude.gsyvipaff.com/#/?code=keqgvT5Y`
- 新人优惠码：`AMM`
- 本站 TG 联系方式：`@XXFF555333`
- 网站战略：方案三——VPN＋机场双核心综合平台
- 视觉方向：Clear Network Observatory（纯白网络观测站）
- 技术架构：Astro＋TypeScript＋Markdown/MDX＋Content Collections＋Pagefind＋自动 Sitemap＋RSS＋Apache 静态部署
- 执行模式：AUTO_CONTINUE
- 执行范围：Phase 00—11

## 02. 三大内容体系与统一底座
1. **Knowledge Center（知识中心）**：VPN 指南 `/vpn/`、客户端中心 `/clients/`、网络百科 `/wiki/`、网络诊断 `/diagnostics/`，承担自然搜索流量获取。
2. **Research Database（研究数据库）**：品牌数据库 `/brands/`、深度评测 `/reviews/`、价格与对比 `/pricing/`，承担主题权威性与用户信任建设。
3. **Decision Center（消费决策中心）**：机场推荐 `/airports/`、决策工具 `/tools/`，承担用户选择及商业转化。
4. **统一数据底座**：`src/data/`（33 家品牌、套餐、历史价格、历史测速、可用性矩阵、6 大平台客户端、协议/线路/风险/证据/实体图谱）+ `src/config/promotion.ts`。

## 03. 核心执行原则
- 商业推荐顺序不等同于独立性能排名，未实测数据严禁伪造或标注为“本站独立实测”。
- 历史档案（`宇宙云`、`灵动云`、`浪网`、`边缘节点`）不得混入当前在售价格排行。
- 保留全部 33 家品牌的原始推广链接、Hash、大小写、优惠码及条款差异。
- 所有可索引页面具备唯一 Title、Meta Description、H1、Canonical、Breadcrumb、语义 HTML、Schema.org JSON-LD 与真实内部链接。
- 章节级检查点与持久化状态位于 `.project/` 与 `docs/PROJECT-STATE.md`。
