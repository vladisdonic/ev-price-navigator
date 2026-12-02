import type { Country, Price } from "@/lib/types/models";

export interface PriceComparison {
  countryCode: string;
  countryName: string;
  flag: string;
  listPriceEUR: number;
  /** Net list price using standard VAT in purchase country: listPriceEUR / (1 + vatRate). */
  listPriceExclVATEUR: number;
  vatRate: number;
  registrationEUR: number;
  transportImportEUR: number;
  subsidyEUR: number;
  totalCostEUR: number;
  /** Positive = this option is cheaper than buying at home (savings). */
  savingsVsHomeEUR: number;
  priceId: string;
  isHomeCountry: boolean;
}

function registrationAmountEUR(c: Country): number {
  if (c.registrationCosts.type !== "fixed") return 0;
  return c.registrationCosts.amount ?? 0;
}

/** Sum of typical import / cross-border costs when registering the car in `homeCountry` after buying abroad. */
function importTotalEUR(home: Country): number {
  const i = home.importFromEU;
  return (
    i.estimatedTransport_EUR +
    i.adminFees_EUR +
    i.ecologyFee_EUR +
    i.otherFees_EUR
  );
}

/**
 * Final comparable total for buying in `purchaseCountry` while living / registering in `homeCountry`.
 * Subsidies (when enabled) reduce totals where applicable — MVP applies home-country purchase subsidy to the home row only.
 */
export function calculateFinalPrice(
  price: Price,
  purchaseCountry: Country,
  homeCountry: Country,
  includeSubsidies: boolean,
  homeSubsidyEUR: number,
): PriceComparison {
  const listPriceEUR = price.priceEUR;
  const registrationEUR = registrationAmountEUR(purchaseCountry);

  let transportImportEUR = 0;
  if (purchaseCountry.id !== homeCountry.id) {
    transportImportEUR = importTotalEUR(homeCountry);
  }

  let subsidyEUR = 0;
  if (includeSubsidies && purchaseCountry.id === homeCountry.id && homeCountry.hasSubsidy) {
    subsidyEUR = homeSubsidyEUR;
  }

  const totalCostEUR = listPriceEUR + registrationEUR + transportImportEUR - subsidyEUR;
  const vatRate = purchaseCountry.vatRate;
  const listPriceExclVATEUR =
    Math.round((listPriceEUR / (1 + vatRate)) * 100) / 100;

  return {
    countryCode: purchaseCountry.id,
    countryName: purchaseCountry.name,
    flag: purchaseCountry.flag,
    listPriceEUR,
    listPriceExclVATEUR,
    vatRate,
    registrationEUR,
    transportImportEUR,
    subsidyEUR,
    totalCostEUR,
    savingsVsHomeEUR: 0,
    priceId: price.id,
    isHomeCountry: purchaseCountry.id === homeCountry.id,
  };
}

export function attachSavingsVsHome(
  rows: PriceComparison[],
  homeTotalEUR: number,
): PriceComparison[] {
  return rows.map((r) => ({
    ...r,
    savingsVsHomeEUR: homeTotalEUR - r.totalCostEUR,
  }));
}
