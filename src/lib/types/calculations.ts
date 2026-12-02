import type { Country, EVModel } from "./models";

export interface TCOInput {
  model: EVModel;
  country: Country;
  annualKm: number;
  homeChargingRatio: number;
  electricityPriceHome: number;
  electricityPricePublic: number;
  ownershipYears: 3 | 5 | 7;
  purchasePrice_EUR: number;
}

export interface TCOResult {
  modelId: string;
  totalCost: number;
  annualBreakdown: {
    energy: number;
    insurancePZP: number;
    insuranceKasko: number;
    service: number;
    tires: number;
    depreciation: number;
    roadTax: number;
  };
  perKmCost: number;
  perMonthCost: number;
  yearlyCosts: Array<{
    year: number;
    total: number;
    cumulative: number;
  }>;
}
