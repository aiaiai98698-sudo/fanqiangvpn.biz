import fs from 'node:fs';
import path from 'node:path';
import { ALL_BRANDS, ACTIVE_BRANDS, HISTORICAL_BRANDS, getAllActivePlans } from '../src/data/brands';
import { PROMOTION_LINKS } from '../src/config/promotion';
import { PROXY_CLIENTS } from '../src/data/clients';

const errors: string[] = [];

if (ALL_BRANDS.length !== 33) {
  errors.push(`Expected 33 brands, got ${ALL_BRANDS.length}`);
}

const slugs = new Set<string>();
for (const b of ALL_BRANDS) {
  if (slugs.has(b.slug)) errors.push(`Duplicate brand slug: ${b.slug}`);
  slugs.add(b.slug);
  if (!PROMOTION_LINKS[b.id]) errors.push(`Missing PROMOTION_LINKS entry for ${b.id}`);
}

const gsy = ALL_BRANDS.find((b) => b.id === 'guangsuyun');
if (!gsy || gsy.plans.length !== 7) {
  errors.push(`GuangSuYun must have 7 plans, got ${gsy?.plans.length ?? 0}`);
}
if (PROMOTION_LINKS.guangsuyun?.url !== 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y') {
  errors.push('GuangSuYun affiliate URL mismatch');
}
if (PROMOTION_LINKS.guangsuyun?.promoCodes[0]?.code !== 'AMM') {
  errors.push('GuangSuYun promo code AMM mismatch');
}

const activePlanBrands = new Set(getAllActivePlans(true).map((p) => p.brandId));
for (const hb of HISTORICAL_BRANDS) {
  if (activePlanBrands.has(hb.id)) {
    errors.push(`Historical brand ${hb.id} leaked into active plans!`);
  }
}

const report = {
  checkedAt: new Date().toISOString(),
  totalBrands: ALL_BRANDS.length,
  activeBrands: ACTIVE_BRANDS.length,
  historicalBrands: HISTORICAL_BRANDS.length,
  totalClients: PROXY_CLIENTS.length,
  activeSharedPlans: getAllActivePlans(false).length,
  errors,
  passed: errors.length === 0,
};

fs.mkdirSync(path.resolve('reports/qa'), { recursive: true });
fs.writeFileSync(path.resolve('reports/qa/data-integrity.json'), JSON.stringify(report, null, 2));

if (errors.length > 0) {
  console.error('Data validation failed:', errors);
  process.exit(1);
}
console.log(`Data validation PASSED: ${ALL_BRANDS.length} brands, ${PROXY_CLIENTS.length} clients, ${report.activeSharedPlans} active shared plans.`);
