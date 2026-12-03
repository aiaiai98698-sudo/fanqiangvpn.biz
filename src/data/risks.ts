export interface RiskNotice {
  id: string;
  category: '运营风险' | '客户端安全' | '宣传边界' | '历史档案';
  title: string;
  severity: 'high' | 'medium' | 'info';
  summary: string;
  mitigation: string;
  relatedUrls: string[];
}

export const RISK_NOTICES: RiskNotice[] = [
  {
    id: 'risk-lifetime-term',
    category: '运营风险',
    title: '“永久/不限时”套餐仅指流量不过期，不代表品牌永久运营',
    severity: 'high',
    summary: '机场行业存在不可控的政策、上游线路与运维成本变化。“永久流量包”仅意味着套餐内额度不按月清零，若服务商停止运营，剩余流量无法兑现。',
    mitigation: '避免一次性投入远超半年预算的金额，重要办公场景建议保留至少一个低成本月付/小流量备用方案。',
    relatedUrls: ['/pricing/onetime/', '/diagnostics/'],
  },
  {
    id: 'risk-nekobox-gp',
    category: '客户端安全',
    title: 'NekoBox 官方警告：切勿使用 Google Play 上的同名第三方控制版本',
    severity: 'high',
    summary: 'NekoBox for Android 官方仓库已提示维护资源有限，并明确警告 Google Play 商店中同名应用已被第三方控制。',
    mitigation: 'Android 用户优先选择 GitHub 官方发布的 v2rayNG、FlClash 或 Hiddify，绝不从非官方应用商店下载同名包。',
    relatedUrls: ['/clients/nekobox/', '/clients/'],
  },
  {
    id: 'risk-mihomo-party',
    category: '客户端安全',
    title: 'Mihomo Party 维护状态存在不确定性，不建议作为主力首选',
    severity: 'medium',
    summary: '参考资料提示 Mihomo Party 应单独关注项目维护状态，不宜未经核实就标为持续更新的首选客户端。',
    mitigation: 'Windows / macOS / Linux 桌面用户优先采用持续活跃维护的 Clash Verge Rev、FlClash 或 v2rayN。',
    relatedUrls: ['/clients/mihomo-party/', '/clients/clash-verge-rev/'],
  },
  {
    id: 'risk-historical-brands',
    category: '历史档案',
    title: '历史品牌档案（宇宙云、灵动云、浪网、边缘节点）已移出当前价格排行',
    severity: 'info',
    summary: '上述 4 家品牌在原始资料中明确标注为 2026-08-09 历史档案（historical）或缺少当前在售套餐核实，不参与现行月付/年付推荐排序。',
    mitigation: '如需选型，请优先参考在售品牌数据库与客观每 GB 成本计算器。',
    relatedUrls: ['/brands/', '/pricing/'],
  },
];
