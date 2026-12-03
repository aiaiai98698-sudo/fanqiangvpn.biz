# DATA-DICTIONARY — 统一数据底座字段定义

所有数据实体定义位于 `src/data/types.ts`，核心模型如下：

1. **Brand (`brands/*.json` / `src/data/brands.ts`)**
   - `id`: 唯一标识符（如 `guangsuyun`）
   - `slug`: URL 路径标识（唯一，稳定）
   - `name`: 品牌中文/常用名
   - `aliases`: 别名数组
   - `commercialOrder`: `1..14` 为重点商业展示序号，`15..33` 为其余品牌序号
   - `tier`: `'flagship_promo' | 'featured' | 'standard' | 'historical'`
   - `status`: `'active' | 'historical' | 'unverified'`
   - `foundedYear`: 资料记载开业年份（可空）
   - `affiliateUrl`: 主推广链接（与 `src/config/promotion.ts` 同步）
   - `altAffiliateUrls`: 备选/历史推广链接
   - `promoCodes`: 优惠码数组（含 code、discount、restriction、evidenceTier）
   - `protocols`: 协议数组（`VLESS`, `Trojan`, `Shadowsocks`, `Hysteria 2` 等）
   - `lineTypes`: 线路类型（`IEPL`, `IPLC`, `BGP`, `直连` 等）
   - `clientMode`: `'both' | 'proprietary_only' | 'third_party_only' | 'unknown'`
   - `regions`: 节点地区与数量（未提供数量时 `count: null`）
   - `deviceLimit`: 设备限制说明
   - `evidenceTier`: 资料证据等级

2. **Plan (`plans`)**
   - `id`, `brandId`, `name`, `billingCycle` (`monthly | quarterly | semiannual | annual | biennial | triennial | onetime`)
   - `priceCny`: 实际支付金额（CNY）
   - `trafficGb`: 流量数值（GB）
   - `trafficPeriod` (`monthly_reset | annual_total | onetime_total | unknown`)
   - `isActive`: 是否当前在售（历史套餐 `false`）
   - `isCustom`: 是否独立定制套餐（不与共享套餐默认混排）
   - `notes`: 套餐独有条款、折扣规则、带宽说明

3. **Client (`clients`)**
   - `id`, `slug`, `name`, `platforms` (`windows | android | ios | macos | linux | openwrt`)
   - `cores`, `protocols`, `maintenanceStatus` (`active | limited | unverified`)
   - `officialSourceType` (`github | appstore | official_docs | official_site`)
   - `officialUrl`, `securityNotes`, `configFormats`
