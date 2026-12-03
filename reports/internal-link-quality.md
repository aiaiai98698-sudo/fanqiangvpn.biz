# 内部链接质量与四重验收摘要

- 检查脚本：`scripts/audit-site-content-links.mjs --strict`、`scripts/audit-links.ts`、`scripts/audit-seo.ts`
- 检查结果：
  - `brokenLinks`: `0`
  - `brokenFragments`: `0`
  - `orphans`: `0`
  - `noSemanticInbound`: `0`
  - `unreachable`: `0`
  - `depthOver3`: `0`
  - `depthDeficits`: `0`（全部适用深度标准的万字级专题、评测与对比页均达到 `>= 10,000` 有效汉字）
- 外部推广链接属性核验：商业推广链接统一采用 `target="_blank"` 及 `nofollow sponsored noopener` 规范属性，且保留原始推广参数 `https://sahude.gsyvipaff.com/#/?code=keqgvT5Y` 与优惠码 `AMM`。
