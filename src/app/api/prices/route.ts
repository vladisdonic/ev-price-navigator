import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import { getLatestPrices } from "@/lib/data/prices";
import { isKvConfigured } from "@/lib/kv-env";
import { toPriceDTO } from "@/lib/utils/serialize";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const modelId = searchParams.get("modelId");
  const cacheKey = `prices:${modelId ?? "all"}`;

  if (isKvConfigured()) {
    try {
      const cached = await kv.get(cacheKey);
      if (cached != null) {
        return NextResponse.json(cached);
      }
    } catch {
      /* continue without cache */
    }
  }

  const prices = await getLatestPrices(modelId ?? undefined);
  const dto = prices.map(toPriceDTO);

  if (isKvConfigured()) {
    try {
      await kv.set(cacheKey, dto, { ex: 3600 });
    } catch {
      /* non-fatal */
    }
  }

  return NextResponse.json(dto);
}
