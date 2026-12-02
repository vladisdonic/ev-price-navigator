import type { Metadata } from "next";
import {
  getCountries,
  getLatestPrices,
  getModels,
  getSubsidies,
  getPriceHistoryForModel,
} from "@/lib/data";
import type { PriceHistoryPoint } from "@/lib/data/price-history";
import { PriceComparator } from "@/components/price-comparator/price-comparator";
import { toEVModelDTO, toPriceDTO } from "@/lib/utils/serialize";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Where to buy an EV cheapest in Europe",
  description:
    "Compare Tesla and EV list prices across European countries with VAT, registration, and import-style costs.",
  openGraph: {
    title: "EVPricer — European EV price radar",
    description: "Compare EV prices across EU markets.",
  },
};

function aggregateHistory(
  points: PriceHistoryPoint[],
): { date: string; priceEUR: number }[] {
  const byDate = new Map<string, number[]>();
  for (const p of points) {
    const arr = byDate.get(p.date) ?? [];
    arr.push(p.priceEUR);
    byDate.set(p.date, arr);
  }
  return [...byDate.entries()]
    .map(([date, vals]) => ({
      date,
      priceEUR: vals.reduce((a, b) => a + b, 0) / vals.length,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export default async function PorovnaniePage() {
  const [models, countries, prices, subsidies] = await Promise.all([
    getModels(),
    getCountries(),
    getLatestPrices(),
    getSubsidies({ activeOnly: true }),
  ]);

  const subsidyMap: Record<string, number> = {};
  for (const s of subsidies) {
    subsidyMap[s.countryCode] = (subsidyMap[s.countryCode] ?? 0) + s.amount_EUR;
  }

  const modelsDto = models.map(toEVModelDTO);
  const pricesDto = prices.map(toPriceDTO);

  const defaultModelId = modelsDto[0]?.id ?? "";
  const rawHistory = defaultModelId ? await getPriceHistoryForModel(defaultModelId, 120) : [];
  const priceHistory = aggregateHistory(rawHistory);

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Where to buy an EV cheapest in Europe
      </h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Compare estimated all-in costs including list price, VAT context, registration, and
        cross-border costs to your home country.
      </p>
      <div className="mt-8">
        <PriceComparator
          initialModels={modelsDto}
          initialCountries={countries}
          initialPrices={pricesDto}
          subsidyMap={subsidyMap}
          priceHistory={priceHistory}
        />
      </div>
    </main>
  );
}
