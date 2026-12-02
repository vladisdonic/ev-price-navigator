import type { Country, Price } from "../types/models";
import countriesSeed from "../../seed/countries.json";
import priceOverrides from "../../seed/prices.json";
import {
  TESLA_PRICE_MODEL_IDS,
  TESLA_SCRAPER_COUNTRY_CODES,
} from "../utils/constants";
import { timestampFromIso } from "../utils/timestamps";

type PriceSeedRow = Omit<Price, "scrapedAt"> & { scrapedAt: string };

/**
 * Baseline EUR (incl. VAT) for Model 3 Standard per market — used to synthesize
 * other trims when no override exists. Tune `prices.json` overrides for SK etc.
 */
const SEED_BASE_EUR_M3_STANDARD: Record<string, number> = {
  SK: 39200,
  CZ: 43960,
  DE: 42990,
  AT: 43900,
  NL: 44800,
  FR: 44100,
  BE: 44400,
  IT: 44800,
  ES: 43700,
  PL: 45800,
  SI: 45000,
  HR: 44600,
};

/** Relative to Model 3 Standard in the same country (Tesla API uses same trim for m3/my). */
const SEED_MODEL_FACTOR_EUR: Record<string, number> = {
  "tesla-model-3-standard": 1,
  "tesla-model-3-long-range": 1.115,
  "tesla-model-y-long-range": 1.138,
  "tesla-model-y-performance": 1.205,
};

const CZK_PER_EUR = 1_099_000 / 43960;
const PLN_PER_EUR = 194900 / 45800;

const SEED_STAMP_ISO = "2025-03-21T06:00:00.000Z";

function normalizeRow(row: PriceSeedRow): Price {
  return {
    ...row,
    scrapedAt: timestampFromIso(row.scrapedAt),
  };
}

function countryMeta(id: string): Country | undefined {
  return (countriesSeed as Country[]).find((c) => c.id === id);
}

function buildSyntheticRow(
  modelId: string,
  countryCode: string,
  priceEUR: number,
  vatRate: number,
): Price {
  let priceLocal: number;
  let currency: string;
  if (countryCode === "CZ") {
    currency = "CZK";
    priceLocal = Math.round(priceEUR * CZK_PER_EUR);
  } else if (countryCode === "PL") {
    currency = "PLN";
    priceLocal = Math.round(priceEUR * PLN_PER_EUR);
  } else {
    currency = "EUR";
    priceLocal = priceEUR;
  }
  const priceExclVAT = Math.round((priceEUR / (1 + vatRate)) * 100) / 100;
  return {
    id: `seed-${modelId}-${countryCode}`,
    modelId,
    countryCode,
    priceLocal,
    currency,
    priceEUR,
    vatRate,
    priceExclVAT,
    source: "seed/synthetic",
    scrapedAt: timestampFromIso(SEED_STAMP_ISO),
    isCurrentPrice: true,
  };
}

function buildCompleteSeedPricesUncached(): Price[] {
  const overrideMap = new Map<string, PriceSeedRow>();
  for (const row of priceOverrides as PriceSeedRow[]) {
    if (!row.isCurrentPrice) continue;
    overrideMap.set(`${row.modelId}|${row.countryCode}`, row);
  }

  const modelIds = TESLA_PRICE_MODEL_IDS;
  const out: Price[] = [];

  for (const countryCode of TESLA_SCRAPER_COUNTRY_CODES) {
    const c = countryMeta(countryCode);
    const baseEur = SEED_BASE_EUR_M3_STANDARD[countryCode];
    if (!c || baseEur === undefined) continue;

    for (const modelId of modelIds) {
      const key = `${modelId}|${countryCode}`;
      const ov = overrideMap.get(key);
      if (ov) {
        out.push(normalizeRow(ov));
        continue;
      }

      const factor = SEED_MODEL_FACTOR_EUR[modelId] ?? 1;
      const priceEUR = Math.round(baseEur * factor);
      out.push(buildSyntheticRow(modelId, countryCode, priceEUR, c.vatRate));
    }
  }

  return out;
}

let cachedSeedPrices: Price[] | null = null;

/** Full demo grid (every tracked model × country). Cached for the module lifetime. */
export function getCompleteSeedPrices(): Price[] {
  if (!cachedSeedPrices) {
    cachedSeedPrices = buildCompleteSeedPricesUncached();
  }
  return cachedSeedPrices;
}

/** Firestore rows replace seed rows for the same model + country. */
export function mergeFirestoreOverSeed(firestore: Price[], seed: Price[]): Price[] {
  const map = new Map<string, Price>();
  for (const p of seed) {
    map.set(`${p.modelId}|${p.countryCode}`, p);
  }
  for (const p of firestore) {
    map.set(`${p.modelId}|${p.countryCode}`, p);
  }
  return [...map.values()];
}
