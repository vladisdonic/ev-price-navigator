import { kv } from "@vercel/kv";
import { isKvConfigured } from "@/lib/kv-env";
import { TESLA_API_MODEL_BY_ID } from "@/lib/utils/constants";

/** Deletes cached `/api/prices` payloads (all + per modelId). */
export async function invalidatePriceCache(): Promise<void> {
  if (!isKvConfigured()) return;
  const keys = ["prices:all", ...Object.keys(TESLA_API_MODEL_BY_ID).map((id) => `prices:${id}`)];
  try {
    await kv.del(...keys);
  } catch (e) {
    console.error("invalidatePriceCache", e);
  }
}
