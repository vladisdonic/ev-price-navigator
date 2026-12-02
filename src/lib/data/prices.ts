import { Timestamp } from "firebase-admin/firestore";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";
import type { Price } from "@/lib/types/models";
import type { ScrapedPrice } from "@/lib/scrapers/utils";
import { getCompleteSeedPrices, mergeFirestoreOverSeed } from "@/lib/data/prices-seed";

/**
 * Latest list prices: Firestore (scraper) overrides seed for each model+country.
 * Without DB or when Firestore has gaps, a full synthetic grid from `prices-seed` fills in.
 */
export async function getLatestPrices(modelId?: string): Promise<Price[]> {
  const seed = getCompleteSeedPrices();
  const db = getAdminDb();

  if (!db) {
    let rows = seed;
    if (modelId) rows = rows.filter((p) => p.modelId === modelId);
    return rows;
  }

  const snap = await db.collection(COLLECTIONS.prices).where("isCurrentPrice", "==", true).get();
  const fsRows = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Price));
  let merged = mergeFirestoreOverSeed(fsRows, seed);
  if (modelId) merged = merged.filter((p) => p.modelId === modelId);
  return merged;
}

/** Writes a new current price row and marks previous current rows for the same model+country as stale. */
export async function saveScrapedPrice(scraped: ScrapedPrice): Promise<void> {
  const db = getAdminDb();
  if (!db) {
    throw new Error("Firebase Admin is not configured");
  }

  const snap = await db.collection(COLLECTIONS.prices).where("isCurrentPrice", "==", true).get();
  const batch = db.batch();
  for (const doc of snap.docs) {
    const d = doc.data() as Price;
    if (d.modelId === scraped.modelId && d.countryCode === scraped.countryCode) {
      batch.update(doc.ref, { isCurrentPrice: false });
    }
  }

  const id = `price-${scraped.modelId}-${scraped.countryCode}-${Date.now()}`;
  const ref = db.collection(COLLECTIONS.prices).doc(id);
  batch.set(ref, {
    id,
    modelId: scraped.modelId,
    countryCode: scraped.countryCode,
    priceLocal: scraped.priceLocal,
    currency: scraped.currency,
    priceEUR: scraped.priceEUR,
    vatRate: scraped.vatRate,
    priceExclVAT: scraped.priceExclVAT,
    source: scraped.source,
    scrapedAt: Timestamp.now(),
    isCurrentPrice: true,
  });
  await batch.commit();
}
