export interface NetworkLineEntity {
  id: string;
  name: string;
  fullName: string;
  layer: string;
  summary: string;
  pros: string[];
  cons: string[];
}

export const NETWORK_LINES: NetworkLineEntity[] = [
  {
    id: 'iepl',
    name: 'IEPL 专线',
    fullName: 'International Ethernet Private Line（国际以太网专线）',
    layer: '二层内网专线',
    summary: '运营商提供的点对点二层内网跨境以太网专线，国内入口与海外出口之间走独立物理/虚拟专用通道，不经过公网国际出口拥堵节点。',
    pros: ['晚高峰稳定性与延迟抖动控制显著优于普通公网直连', '避免公网跨境路由绕行与常规 QoS 限速'],
    cons: ['专线带宽采购成本高，低价跑量套餐难以长期维持全量真专线供给'],
  },
  {
    id: 'iplc',
    name: 'IPLC 专线',
    fullName: 'International Private Leased Circuit（国际专线电路）',
    layer: '一层/二层专用电路',
    summary: '传统点对点国际专用租用电路，具备固定端到端通道与极低传输抖动，常用于高要求跨境办公与企业级专线节点。',
    pros: ['端到端延迟稳定、抗公网波动能力强'],
    cons: ['成本高昂，部分品牌仅在高端或定制套餐中提供全 IPLC 接入'],
  },
  {
    id: 'bgp',
    name: 'BGP 智能中转',
    fullName: 'Border Gateway Protocol 多线中转接入',
    layer: '三层路由优化',
    summary: '国内入口机房接入电信、联通、移动等多线 BGP 带宽，自动为不同地区宽带匹配最优入口，再通过中转或专线送往海外落地。',
    pros: ['三网（电信/联通/移动）跨省跨运营商接入延迟更均衡'],
    cons: ['中转机房若遭遇上游清洗或入口被封，需依赖服务商切换备用入口'],
  },
  {
    id: 'direct',
    name: '公网直连（含 CN2 GIA / 优化线路）',
    fullName: 'Public Internet Direct Routing',
    layer: '公网路由',
    summary: '本地流量直接通过公网国际出口连接海外 VPS。普通直连晚高峰丢包严重，优质 CN2 GIA / 9929 优化线路成本接近轻量中转。',
    pros: ['部署成本透明，单人自建可控'],
    cons: ['普通直连晚高峰拥堵明显，且容易触发高频连接端口封锁'],
  },
];
