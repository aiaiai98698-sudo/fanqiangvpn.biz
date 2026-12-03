# OPERATIONS — 长期内容生产与持续运营规范

- 自动化脚本：
  - `npm run data:validate`：校验 33 家品牌、套餐、推广链接、外键与历史标记
  - `npm run content:audit`：统计有效正文字数、检查草稿与章节完整度
  - `npm run seo:audit`：检查 Title、Description、Canonical、H1、Schema 与 Sitemap 一致性
  - `npm run links:audit`：检查全站内部链接与孤立页面
  - `npm run search:test`：验证 Pagefind 索引与中文关键词检索
  - `npm run test:tools`：决策计算器与价格逻辑单元测试
- 增量维护：更新价格或品牌档案后，运行 `npm run test:all` 验证受影响页面，不无故全量重写已验收正文。
