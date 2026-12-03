# 孤立页与全站点击深度审计报告

- 数据来源：`node scripts/audit-site-content-links.mjs --strict`
- 统计范围：100 个实际构建 HTML 页面（99 个可索引候选页，排除 `/404.html`）
- 有效内部链接边数：`6,021` 条（站外链接 `387` 条）

## 核心可达性指标

| 指标 | 结果 | 说明 |
| --- | --- | --- |
| 失效内链（`brokenLinks`） | `0` | 全站 6,021 条内链全部指向有效静态输出 |
| 失效锚点（`brokenFragments`） | `0` | 全部 `#fragment` 目标 ID 均已校验存在 |
| 孤立页（`orphans`） | `0` | 无任何入链为 0 的页面 |
| 缺少正文/枢纽入链页（`noSemanticInbound`） | `0` | 除 `/` 与 `/404.html` 外，所有页面均具备非导航/非页脚入链 |
| 从首页不可达页（`unreachable`） | `0` | 从 `/` 出发 BFS 100% 可达 |
| 点击深度 > 3 页数（`depthOver3`） | `0` | 全部 99 个可索引页面均在 1–3 次点击内可达 |

## 本轮结构改进

1. 升级 `src/pages/brands/[slug].astro`：自动匹配 `reviews` 与 `compare` 集合，为所有拥有深度评测或横向对比的品牌档案页动态生成双向实体互链。
2. 升级 `src/pages/compare/index.astro`：新增同口径对照矩阵表与光速云（`AMM`）商业转化入口。
