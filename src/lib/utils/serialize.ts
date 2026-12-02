import type { Timestamp } from "firebase/firestore";
import type { EVModel, Price } from "@/lib/types/models";
import type { EVModelDTO, PriceDTO } from "@/lib/types/serialized";

function tsToIso(t: Timestamp | undefined): string | undefined {
  if (!t) return undefined;
  const maybe = t as unknown as { toDate?: () => Date; seconds?: number; _seconds?: number };
  if (typeof maybe.toDate === "function") {
    return maybe.toDate().toISOString();
  }
  const sec = maybe.seconds ?? maybe._seconds;
  if (typeof sec === "number") {
    return new Date(sec * 1000).toISOString();
  }
  return undefined;
}

export function toPriceDTO(p: Price): PriceDTO {
  const scrapedAt = tsToIso(p.scrapedAt) ?? new Date().toISOString();
  return {
    ...p,
    scrapedAt,
  };
}

export function toEVModelDTO(m: EVModel): EVModelDTO {
  return {
    ...m,
    createdAt: tsToIso(m.createdAt),
    updatedAt: tsToIso(m.updatedAt),
  };
}
