import type { Timestamp } from "firebase/firestore";

export type BodyType = "sedan" | "suv" | "hatchback" | "crossover";

export interface EVModel {
  id: string;
  slug: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  batteryCapacity_kWh: number;
  rangeWLTP_km: number;
  consumption_kWhPer100km: number;
  power_kW: number;
  bodyType: BodyType;
  imageUrl: string;
  thumbnailUrl: string;
  configuratorUrls: Record<string, string>;
  serviceEstimate_EUR: number;
  tireEstimate_EUR: number;
  depreciationCurve: number[];
  active: boolean;
  order: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Price {
  id: string;
  modelId: string;
  countryCode: string;
  priceLocal: number;
  currency: string;
  priceEUR: number;
  vatRate: number;
  priceExclVAT: number;
  source: string;
  scrapedAt: Timestamp;
  isCurrentPrice: boolean;
}

export interface Country {
  id: string;
  name: string;
  nameLocal: string;
  flag: string;
  currency: string;
  vatRate: number;
  registrationCosts: {
    type: "fixed" | "variable";
    amount?: number;
    formula?: string;
    notes: string;
  };
  importFromEU: {
    estimatedTransport_EUR: number;
    adminFees_EUR: number;
    ecologyFee_EUR: number;
    otherFees_EUR: number;
    notes: string;
  };
  electricityPrice_kWh: number;
  publicChargingPrice_kWh: number;
  hasSubsidy: boolean;
  active: boolean;
}

export interface Subsidy {
  id: string;
  countryCode: string;
  name: string;
  description: string;
  amount_EUR: number;
  maxVehiclePrice_EUR?: number;
  conditions: string[];
  validFrom: Timestamp;
  validTo: Timestamp | null;
  sourceUrl: string;
  active: boolean;
}

export interface ExchangeRate {
  id: string;
  date: string;
  rates: Record<string, number>;
  source: string;
  fetchedAt: Timestamp;
}

export interface PriceHistoryEntry {
  id: string;
  modelId: string;
  countryCode: string;
  priceEUR: number;
  date: string;
  scrapedAt: Timestamp;
}

export interface InsuranceEstimate {
  id: string;
  countryCode: string;
  modelId: string;
  pzpAnnual_EUR: number;
  kaskoAnnual_EUR: number;
  provider?: string;
  affiliateUrl?: string;
  updatedAt: Timestamp;
}

export interface Subscriber {
  id: string;
  email: string;
  modelIds: string[];
  targetPrice_EUR?: number;
  countryCode: string;
  createdAt: Timestamp;
  confirmedAt?: Timestamp;
  active: boolean;
}
