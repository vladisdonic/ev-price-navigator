/** Client-safe DTOs (JSON-serializable from Server Components). */
import type { EVModel, Price } from "./models";

export type PriceDTO = Omit<Price, "scrapedAt"> & { scrapedAt: string };

export type EVModelDTO = Omit<EVModel, "createdAt" | "updatedAt"> & {
  createdAt?: string;
  updatedAt?: string;
};
