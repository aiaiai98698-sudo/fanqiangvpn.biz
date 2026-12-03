import { FEATURED_BRANDS } from './featured';
import { REMAINING_BRANDS } from './remaining';
import type { Brand, Plan } from '../types';

export const ALL_BRANDS: Brand[] = [...FEATURED_BRANDS, ...REMAINING_BRANDS].sort(
  (a, b) => a.commercialOrder - b.commercialOrder
);

export const ACTIVE_BRANDS: Brand[] = ALL_BRANDS.filter((b) => b.status === 'active');
export const HISTORICAL_BRANDS: Brand[] = ALL_BRANDS.filter((b) => b.status === 'historical');

export function getBrandBySlug(slug: string): Brand | undefined {
  return ALL_BRANDS.find((b) => b.slug === slug);
}

export function getAllActivePlans(includeCustom = false): Array<Plan & { brandName: string; brandSlug: string; commercialOrder: number }> {
  const rows: Array<Plan & { brandName: string; brandSlug: string; commercialOrder: number }> = [];
  for (const brand of ACTIVE_BRANDS) {
    for (const plan of brand.plans) {
      if (!plan.isActive) continue;
      if (!includeCustom && plan.isCustom) continue;
      rows.push({
        ...plan,
        brandName: brand.name,
        brandSlug: brand.slug,
        commercialOrder: brand.commercialOrder,
      });
    }
  }
  return rows;
}
