import { describe, it, expect } from 'vitest';
import { ALL_BRANDS, HISTORICAL_BRANDS, getAllActivePlans } from '../src/data/brands';
import { PROMOTION_LINKS } from '../src/config/promotion';
import { getMonthlyEquivalent, getCostPerGb, estimateOnetimeMonths } from '../src/utils/pricing';

describe('FanQiang VPN Unified Data & Pricing Calculations', () => {
  it('contains all 33 brands in commercial order', () => {
    expect(ALL_BRANDS.length).toBe(33);
    expect(ALL_BRANDS[0].id).toBe('guangsuyun');
    expect(ALL_BRANDS[10].id).toBe('guangnianti');
    expect(ALL_BRANDS[13].id).toBe('xiaoming');
  });

  it('keeps GuangSuYun 7 plans, AMM code and exact affiliate URL intact', () => {
    const gsy = ALL_BRANDS.find((b) => b.id === 'guangsuyun')!;
    expect(gsy.plans.length).toBe(7);
    expect(PROMOTION_LINKS.guangsuyun.url).toBe('https://sahude.gsyvipaff.com/#/?code=keqgvT5Y');
    expect(PROMOTION_LINKS.guangsuyun.promoCodes[0].code).toBe('AMM');
  });

  it('excludes historical brands from active shared plans', () => {
    const activeIds = new Set(getAllActivePlans(true).map((p) => p.brandId));
    for (const h of HISTORICAL_BRANDS) {
      expect(activeIds.has(h.id)).toBe(false);
    }
  });

  it('calculates annual monthly equivalent and cost per GB accurately', () => {
    const gsy = ALL_BRANDS.find((b) => b.id === 'guangsuyun')!;
    const lite = gsy.plans.find((p) => p.id === 'gsy-lite')!;
    const onetime = gsy.plans.find((p) => p.id === 'gsy-147')!;

    expect(getMonthlyEquivalent(lite)).toBe(8.25);
    expect(getCostPerGb(lite)).toBe(0.1196);
    expect(getMonthlyEquivalent(onetime)).toBeNull();
    expect(getCostPerGb(onetime)).toBe(0.5951);
    expect(estimateOnetimeMonths(247, 30)).toBe(8.2);
  });
});
