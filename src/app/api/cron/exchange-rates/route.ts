import { NextRequest, NextResponse } from "next/server";
import { saveExchangeRateSnapshot } from "@/lib/data/exchange-rates";
import { fetchFrankfurterLatest } from "@/lib/scrapers/exchange-rates";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { date, rates } = await fetchFrankfurterLatest();
  await saveExchangeRateSnapshot({
    date,
    rates,
    source: "Frankfurter",
  });

  return NextResponse.json({ ok: true, date, currencies: Object.keys(rates).length });
}
