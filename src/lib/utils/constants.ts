/** Tesla website locale path segment used in API URLs (lowercase region codes). */
export const TESLA_LOCALE_BY_COUNTRY: Record<string, string> = {
  SK: "sk_sk",
  CZ: "cs_cz",
  DE: "de_de",
  AT: "de_at",
  NL: "nl_nl",
  FR: "fr_fr",
  BE: "nl_be",
  IT: "it_it",
  ES: "es_es",
  PL: "pl_pl",
  SI: "sl_si",
  HR: "hr_hr",
};

/** Map internal Firestore model ids → Tesla public API `model` query param. */
export const TESLA_API_MODEL_BY_ID: Record<string, string> = {
  "tesla-model-3-standard": "m3",
  "tesla-model-3-long-range": "m3",
  "tesla-model-y-long-range": "my",
  "tesla-model-y-performance": "my",
};

/** Countries we track in the price radar (must match Tesla locale map). */
export const TESLA_SCRAPER_COUNTRY_CODES = Object.keys(TESLA_LOCALE_BY_COUNTRY);

/** Internal Firestore model ids used for pricing. */
export const TESLA_PRICE_MODEL_IDS = Object.keys(TESLA_API_MODEL_BY_ID);
