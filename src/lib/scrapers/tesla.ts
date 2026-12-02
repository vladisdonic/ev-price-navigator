import { TESLA_API_MODEL_BY_ID, TESLA_LOCALE_BY_COUNTRY } from "@/lib/utils/constants";
import type { ScrapedPrice } from "@/lib/scrapers/utils";

const TESLA_BASE = "https://www.tesla.com";

const UA_CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const UA_SAFARI_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";

function acceptLanguageForLocale(locale: string): string {
  const parts = locale.split("_");
  if (parts.length !== 2) return "en-US,en;q=0.9";
  const [lang, region] = parts;
  return `${lang.toLowerCase()}-${region.toUpperCase()},${lang.toLowerCase()};q=0.9,en;q=0.8`;
}

function designReferer(locale: string, teslaModel: string): string {
  const path = teslaModel === "my" ? "modely" : "model3";
  return `${TESLA_BASE}/${locale}/${path}/design`;
}

/** Full Chrome-like headers (WAF often expects Referer + Origin + Sec-Fetch-*). */
function chromeLikeHeaders(locale: string, teslaModel: string, ua: string): Record<string, string> {
  const referer = designReferer(locale, teslaModel);
  return {
    Accept: "application/json, text/plain, */*",
    "Accept-Language": acceptLanguageForLocale(locale),
    "User-Agent": ua,
    Referer: referer,
    Origin: TESLA_BASE,
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-origin",
    "Sec-Ch-Ua": '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    "Sec-Ch-Ua-Mobile": "?0",
    "Sec-Ch-Ua-Platform": '"Windows"',
  };
}

/** Second attempt: fewer fingerprint headers (mobile UA + minimal set). */
function minimalHeaders(locale: string, teslaModel: string, ua: string): Record<string, string> {
  return {
    Accept: "application/json, text/plain, */*",
    "Accept-Language": acceptLanguageForLocale(locale),
    "User-Agent": ua,
    Referer: designReferer(locale, teslaModel),
    Origin: TESLA_BASE,
  };
}

/** Optional: route through ScraperAPI (residential IPs) — set SCRAPERAPI_KEY in env. */
function wrapUrlForProxyFetch(teslaUrl: string): string {
  const key = process.env.SCRAPERAPI_KEY?.trim();
  if (!key) return teslaUrl;
  const params = new URLSearchParams({
    api_key: key,
    render: "false",
    url: teslaUrl,
  });
  return `https://api.scraperapi.com/?${params.toString()}`;
}

async function fetchComposeWithRetries(
  url: string,
  locale: string,
  teslaModel: string,
): Promise<Response> {
  const fetchUrl = wrapUrlForProxyFetch(url);
  const viaScraper = fetchUrl !== url;

  if (viaScraper) {
    return fetch(fetchUrl, { cache: "no-store", redirect: "follow" });
  }

  const primaryUa = process.env.TESLA_USER_AGENT?.trim() || UA_CHROME;
  const attempts: Array<{ headers: Record<string, string> }> = [
    { headers: chromeLikeHeaders(locale, teslaModel, primaryUa) },
    { headers: minimalHeaders(locale, teslaModel, UA_SAFARI_IOS) },
  ];

  let last: Response | undefined;
  for (let i = 0; i < attempts.length; i++) {
    last = await fetch(fetchUrl, {
      headers: attempts[i]!.headers,
      cache: "no-store",
      redirect: "follow",
    });
    if (last.ok) return last;
    if (last.status !== 403 && last.status !== 429) return last;
    if (i < attempts.length - 1) {
      await new Promise((r) => setTimeout(r, 400 + Math.random() * 200));
    }
  }
  return last!;
}

function findNumericPrice(obj: unknown, depth = 0): number | null {
  if (depth > 8 || obj === null || obj === undefined) return null;
  if (typeof obj === "number" && Number.isFinite(obj) && obj > 1000) return obj;
  if (typeof obj === "object" && !Array.isArray(obj)) {
    const o = obj as Record<string, unknown>;
    if (typeof o.price === "number" && o.price > 1000) return o.price;
    if (typeof o.PurchasePrice === "number" && o.PurchasePrice > 1000) return o.PurchasePrice;
    for (const v of Object.values(o)) {
      const n = findNumericPrice(v, depth + 1);
      if (n !== null) return n;
    }
  }
  if (Array.isArray(obj)) {
    for (const v of obj) {
      const n = findNumericPrice(v, depth + 1);
      if (n !== null) return n;
    }
  }
  return null;
}

/**
 * Best-effort Tesla configurator API scrape.
 * Uses browser-like headers + Referer to the design page. Many cloud/datacenter IPs still get HTTP 403;
 * set TESLA_USER_AGENT or run from a residential IP / external job if needed.
 */
export async function scrapeTeslaPrice(
  countryCode: string,
  modelId: string,
  vatRate: number,
): Promise<ScrapedPrice> {
  const locale = TESLA_LOCALE_BY_COUNTRY[countryCode];
  const teslaModel = TESLA_API_MODEL_BY_ID[modelId];
  if (!locale || !teslaModel) {
    throw new Error(`Unsupported Tesla scrape target: ${countryCode} / ${modelId}`);
  }

  const url = `${TESLA_BASE}/${locale}/api/tesla/product/configurator/compose?model=${encodeURIComponent(teslaModel)}`;

  const response = await fetchComposeWithRetries(url, locale, teslaModel);

  if (!response.ok) {
    throw new Error(`Tesla API ${countryCode}/${teslaModel}: HTTP ${response.status}`);
  }

  const data: unknown = await response.json();
  const priceLocal = findNumericPrice(data);
  if (priceLocal === null) {
    throw new Error(`Tesla API ${countryCode}: could not parse price from JSON`);
  }

  const currency =
    countryCode === "CZ"
      ? "CZK"
      : countryCode === "PL"
        ? "PLN"
        : "EUR";

  let priceEUR = priceLocal;
  if (currency !== "EUR") {
    const fx = await fetch(`https://api.frankfurter.app/latest?from=${currency}&to=EUR`, {
      cache: "no-store",
    });
    if (fx.ok) {
      const j = (await fx.json()) as { rates?: { EUR?: number } };
      const rate = j.rates?.EUR;
      if (typeof rate === "number") priceEUR = priceLocal * rate;
    }
  }

  const priceExclVAT = priceEUR / (1 + vatRate);

  return {
    modelId,
    countryCode,
    priceLocal,
    currency,
    priceEUR,
    vatRate,
    priceExclVAT,
    source: `tesla.com/${locale}`,
  };
}
