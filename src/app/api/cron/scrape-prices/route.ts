import { NextRequest, NextResponse } from "next/server";
import { appendPriceHistoryEntry } from "@/lib/data/price-history";
import { getCountry } from "@/lib/data/countries";
import { saveScrapedPrice } from "@/lib/data/prices";
import { invalidatePriceCache } from "@/lib/prices-cache";
import { scrapeTeslaPrice } from "@/lib/scrapers/tesla";
import { TESLA_API_MODEL_BY_ID, TESLA_LOCALE_BY_COUNTRY } from "@/lib/utils/constants";

const DELAY_MS = 2000;

const COUNTRY_CODES = Object.keys(TESLA_LOCALE_BY_COUNTRY);
const MODEL_IDS = Object.keys(TESLA_API_MODEL_BY_ID);

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const results: Array<{
    country: string;
    model: string;
    status: "ok" | "error";
    price?: number;
    error?: string;
  }> = [];

  for (const countryCode of COUNTRY_CODES) {
    const country = await getCountry(countryCode);
    const vatRate = country?.vatRate ?? 0.2;

    for (const modelId of MODEL_IDS) {
      try {
        const priceData = await scrapeTeslaPrice(countryCode, modelId, vatRate);
        await saveScrapedPrice(priceData);
        await appendPriceHistoryEntry(modelId, countryCode, priceData.priceEUR);
        results.push({
          country: countryCode,
          model: modelId,
          status: "ok",
          price: priceData.priceEUR,
        });
      } catch (error) {
        results.push({
          country: countryCode,
          model: modelId,
          status: "error",
          error: String(error),
        });
      }
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }

  await invalidatePriceCache();

  return NextResponse.json({ scraped: results.length, results });
}
