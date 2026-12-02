/** Frankfurter ECB-based rates with EUR as base (units of quote currency per 1 EUR). */
export async function fetchFrankfurterLatest(): Promise<{
  date: string;
  rates: Record<string, number>;
}> {
  const r = await fetch(
    "https://api.frankfurter.app/latest?from=EUR&to=CZK,PLN,CHF,USD,HUF",
    { next: { revalidate: 0 } },
  );
  if (!r.ok) {
    throw new Error(`Frankfurter HTTP ${r.status}`);
  }
  const j = (await r.json()) as { date: string; rates: Record<string, number> };
  return {
    date: j.date,
    rates: { EUR: 1, ...j.rates },
  };
}
