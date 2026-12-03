import type { BillingCycle, Plan } from '../data/types';

export function getCycleMonths(cycle: BillingCycle): number | null {
  switch (cycle) {
    case 'monthly': return 1;
    case 'quarterly': return 3;
    case 'semiannual': return 6;
    case 'annual': return 12;
    case 'biennial': return 24;
    case 'triennial': return 36;
    case 'onetime': return null;
  }
}

export function getMonthlyEquivalent(plan: Plan): number | null {
  const months = getCycleMonths(plan.billingCycle);
  if (!months || plan.priceCny <= 0) return null;
  return Number((plan.priceCny / months).toFixed(2));
}

export function getTotalPeriodTrafficGb(plan: Plan): number | null {
  if (plan.trafficGb === null || plan.trafficGb <= 0) return null;
  if (plan.trafficPeriod === 'onetime_total' || plan.trafficPeriod === 'annual_total') {
    return plan.trafficGb;
  }
  if (plan.trafficPeriod === 'monthly_reset') {
    const months = getCycleMonths(plan.billingCycle);
    if (!months) return null;
    return plan.trafficGb * months;
  }
  return null;
}

export function getCostPerGb(plan: Plan): number | null {
  const totalGb = getTotalPeriodTrafficGb(plan);
  if (!totalGb || totalGb <= 0) return null;
  return Number((plan.priceCny / totalGb).toFixed(4));
}

export function estimateOnetimeMonths(totalTrafficGb: number, monthlyUsageGb: number): number | null {
  if (totalTrafficGb <= 0 || monthlyUsageGb <= 0) return null;
  return Number((totalTrafficGb / monthlyUsageGb).toFixed(1));
}

export function formatBillingCycle(cycle: BillingCycle): string {
  const map: Record<BillingCycle, string> = {
    monthly: '月付',
    quarterly: '季付',
    semiannual: '半年付',
    annual: '年付',
    biennial: '两年付',
    triennial: '三年付',
    onetime: '一次性付费',
  };
  return map[cycle];
}

export function formatTrafficPeriod(period: Plan['trafficPeriod']): string {
  const map: Record<Plan['trafficPeriod'], string> = {
    monthly_reset: '每月重置',
    annual_total: '全年总量',
    onetime_total: '一次性不限时',
    unknown: '周期未注明',
  };
  return map[period];
}
