import type { Country, EVModel, ExchangeRate, InsuranceEstimate, Price, Subsidy } from "./models";

export type PricesApiResponse = Price[];

export type ModelsApiResponse = EVModel[];

export type CountriesApiResponse = Country[];

export type SubsidiesApiResponse = Subsidy[];

export type ExchangeRatesApiResponse = ExchangeRate | null;

export type InsuranceApiResponse = InsuranceEstimate[];
