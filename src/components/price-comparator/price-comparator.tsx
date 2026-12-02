"use client";

import { useMemo, useState } from "react";
import { ModelSelector } from "./model-selector";
import { CountrySelector } from "./country-selector";
import { PriceTable } from "./price-table";
import { PriceChart } from "./price-chart";
import { SubsidyToggle } from "./subsidy-toggle";
import {
  attachSavingsVsHome,
  calculateFinalPrice,
  type PriceComparison,
} from "@/lib/calculations/pricing";
import type { Country, Price } from "@/lib/types/models";
import type { EVModelDTO, PriceDTO } from "@/lib/types/serialized";

interface Props {
  initialModels: EVModelDTO[];
  initialCountries: Country[];
  initialPrices: PriceDTO[];
  subsidyMap: Record<string, number>;
  priceHistory: { date: string; priceEUR: number }[];
}

export function PriceComparator({
  initialModels,
  initialCountries,
  initialPrices,
  subsidyMap,
  priceHistory,
}: Props) {
  const [selectedModel, setSelectedModel] = useState<string>(initialModels[0]?.id ?? "");
  const [homeCountry, setHomeCountry] = useState<string>("SK");
  const [includeSubsidies, setIncludeSubsidies] = useState(false);

  const comparisons = useMemo(() => {
    const modelPrices = initialPrices.filter(
      (p) => p.modelId === selectedModel && p.isCurrentPrice,
    );
    const home = initialCountries.find((c) => c.id === homeCountry);
    if (!home) return [];

    const homeSubsidy = subsidyMap[homeCountry] ?? 0;

    const rows: PriceComparison[] = modelPrices
      .map((price) => {
        const purchaseCountry = initialCountries.find((c) => c.id === price.countryCode);
        if (!purchaseCountry) return null;
        const p = price as unknown as Price;
        return calculateFinalPrice(
          p,
          purchaseCountry,
          home,
          includeSubsidies,
          includeSubsidies ? homeSubsidy : 0,
        );
      })
      .filter((r): r is PriceComparison => r !== null);

    const homeRow = rows.find((r) => r.countryCode === homeCountry);
    const homeTotal = homeRow?.totalCostEUR ?? 0;
    const withSavings = attachSavingsVsHome(rows, homeTotal);
    return withSavings.sort((a, b) => a.totalCostEUR - b.totalCostEUR);
  }, [selectedModel, homeCountry, includeSubsidies, initialPrices, initialCountries, subsidyMap]);

  const modelLabel = useMemo(() => {
    const m = initialModels.find((x) => x.id === selectedModel);
    return m ? `${m.brand} ${m.model}` : "";
  }, [initialModels, selectedModel]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        <ModelSelector
          models={initialModels}
          value={selectedModel}
          onChange={setSelectedModel}
        />
        <CountrySelector
          countries={initialCountries}
          value={homeCountry}
          onChange={setHomeCountry}
        />
        <SubsidyToggle checked={includeSubsidies} onChange={setIncludeSubsidies} />
      </div>

      <PriceTable comparisons={comparisons} homeCountry={homeCountry} />

      <p className="max-w-3xl text-xs text-muted-foreground">
        <strong>Note:</strong> Tesla often highlights the{" "}
        <strong>net price before VAT</strong>. A figure around <strong>€37,917</strong> matches{" "}
        <strong>€45,500 ÷ 1.20</strong> (net at the old 20% VAT split), not the gross total with VAT.
        The <strong>List price</strong> column is <strong>incl. VAT</strong>; <strong>Excl. VAT</strong>{" "}
        uses each country&apos;s current standard VAT rate (e.g. SK 23%). Live Tesla totals may differ —
        run the price scraper or adjust seed overrides when needed.
      </p>

      <PriceChart points={priceHistory} modelLabel={modelLabel} />
    </div>
  );
}
