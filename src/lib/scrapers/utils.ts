export interface ScrapedPrice {
  modelId: string;
  countryCode: string;
  priceLocal: number;
  currency: string;
  priceEUR: number;
  vatRate: number;
  priceExclVAT: number;
  source: string;
}
