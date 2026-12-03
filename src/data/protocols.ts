export interface ProtocolEntity {
  id: string;
  slug: string;
  name: string;
  category: '现代无特征/流控' | 'TLS伪装' | '经典加密' | 'UDP加速';
  summary: string;
  advantages: string[];
  limitations: string[];
  compatibleClients: string[];
}

export const PROTOCOLS: ProtocolEntity[] = [
  {
    id: 'vless',
    slug: 'vless',
    name: 'VLESS (含 XTLS-Vision / Reality)',
    category: '现代无特征/流控',
    summary: '轻量级无状态代理传输协议，省去冗余加密开销，常配合 TLS 或 Reality 指纹伪装使用，是目前专线机场采用率最高的协议之一。',
    advantages: ['协议头极简，吞吐性能高', '配合 Reality 可免去自备域名证书并增强抗主动探测能力'],
    limitations: ['本身不提供传输层加密，必须搭配 TLS 或 Reality 使用'],
    compatibleClients: ['Clash Verge Rev', 'v2rayN', 'FlClash', 'v2rayNG', 'Shadowrocket', 'Stash', 'Hiddify', 'Karing'],
  },
  {
    id: 'trojan',
    slug: 'trojan',
    name: 'Trojan',
    category: 'TLS伪装',
    summary: '将代理流量直接封装在标准 HTTPS/TLS 443 端口流量中，外观与正常网站访问高度一致。',
    advantages: ['TLS 原生伪装度高，跨平台客户端兼容性极广', '配置结构直观，排障成本低'],
    limitations: ['在高并发短连接下存在一定 TLS 握手延迟开销'],
    compatibleClients: ['Clash Verge Rev', 'v2rayN', 'Shadowrocket', 'Stash', 'Quantumult X', 'Surge', 'OpenClash'],
  },
  {
    id: 'shadowsocks',
    slug: 'shadowsocks',
    name: 'Shadowsocks (AEAD / 2022)',
    category: '经典加密',
    summary: '经典的轻量级 SOCKS5 加密代理协议，AEAD 与 Shadowsocks-2022 版本在配合 IEPL/IPLC 内网专线时依然拥有极低 CPU 占用与极高转发效率。',
    advantages: ['加解密开销极低，适合老旧路由器与大带宽专线内部传输', '几乎所有客户端原生支持'],
    limitations: ['直连公网环境下抗特征识别能力弱于 VLESS-Reality，通常需依赖专线中转'],
    compatibleClients: ['全平台几乎所有主流代理客户端'],
  },
  {
    id: 'hysteria2',
    slug: 'hysteria2',
    name: 'Hysteria 2',
    category: 'UDP加速',
    summary: '基于 QUIC (UDP) 与拥塞控制改进的高速协议，专为高丢包率、跨洋高延迟弱网环境设计。',
    advantages: ['在跨洋高丢包公网链路下仍能跑出较高单线程吞吐', '支持端口跳跃与伪装 HTTP/3 流量'],
    limitations: ['部分校园网、企业内网或运营商对 UDP 存在严格 QoS 限速，极端情况下可能断流'],
    compatibleClients: ['Clash Verge Rev (Mihomo)', 'v2rayN', 'FlClash', 'v2rayNG', 'Shadowrocket', 'Hiddify', 'Karing', 'sing-box'],
  },
];
