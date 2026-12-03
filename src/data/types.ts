export type EvidenceTier =
  | 'site_measured'
  | 'vendor_official'
  | 'user_provided'
  | 'third_party'
  | 'historical'
  | 'editorial'
  | 'unverified'
  | 'not_tested';

export type BillingCycle =
  | 'monthly'
  | 'quarterly'
  | 'semiannual'
  | 'annual'
  | 'biennial'
  | 'triennial'
  | 'onetime';

export type TrafficPeriod =
  | 'monthly_reset'
  | 'annual_total'
  | 'onetime_total'
  | 'unknown';

export type ClientMode =
  | 'both'
  | 'proprietary_only'
  | 'third_party_only'
  | 'unknown';

export type AvailabilityStatus =
  | 'supported'
  | 'node_dependent'
  | 'partial'
  | 'unsupported'
  | 'unknown';

export interface Plan {
  id: string;
  brandId: string;
  name: string;
  billingCycle: BillingCycle;
  priceCny: number;
  trafficGb: number | null;
  trafficPeriod: TrafficPeriod;
  isActive: boolean;
  isCustom?: boolean;
  isPromotionalLimited?: boolean;
  notes?: string;
}

export interface SpeedSample {
  region: string;
  latencyMs: number | null;
  downloadMbps: number | null;
}

export interface PerformanceRecord {
  recordDate: string;
  periodLabel: string; // e.g. '非晚高峰'
  evidenceTier: EvidenceTier;
  note: string;
  samples: SpeedSample[];
}

export interface ServiceAvailability {
  evidenceTier: EvidenceTier;
  note?: string;
  services: Record<string, AvailabilityStatus>;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  aliases?: string[];
  commercialOrder: number; // 1..14 featured, 15..33 remaining
  sourceArchiveNo?: number;
  tier: 'flagship_promo' | 'featured' | 'standard' | 'historical';
  status: 'active' | 'historical';
  accentColor: string;
  foundedYear: number | null;
  protocols: string[];
  lineTypes: string[];
  clientMode: ClientMode;
  clientNotes: string;
  regionsSummary: string;
  deviceLimit: string;
  paymentMethods: string[];
  summary: string;
  highlights: string[];
  limitations: string[];
  conflicts?: string[];
  entrySpecText?: string; // for brands without full plan table
  plans: Plan[];
  performance?: PerformanceRecord;
  availability?: ServiceAvailability;
  evidenceTier: EvidenceTier;
  lastVerified: string;
  updatedAt: string;
}

export type PlatformId = 'windows' | 'android' | 'ios' | 'macos' | 'linux' | 'openwrt';

export interface ProxyClient {
  id: string;
  slug: string;
  name: string;
  aliases?: string[];
  platforms: PlatformId[];
  cores: string[];
  protocols: string[];
  configFormats: string[];
  maintenanceStatus: 'active' | 'limited' | 'unverified';
  pricingModel: 'free_oss' | 'freemium' | 'paid';
  officialSourceType: 'github' | 'appstore' | 'official_docs' | 'official_site';
  officialUrl?: string;
  positioning: string;
  securityNotes: string;
  platformNotes: Partial<Record<PlatformId, string>>;
  commonErrors: { symptom: string; cause: string; fix: string }[];
  updatedAt: string;
}
