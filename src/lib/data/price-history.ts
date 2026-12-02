import { Timestamp } from "firebase-admin/firestore";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";

export interface PriceHistoryPoint {
  date: string;
  countryCode: string;
  priceEUR: number;
}

/** Latest history points for charts (MVP — empty if collection not populated). */
export async function getPriceHistoryForModel(
  modelId: string,
  limit = 60,
): Promise<PriceHistoryPoint[]> {
  const db = getAdminDb();
  if (!db) return [];

  try {
    const snap = await db
      .collection(COLLECTIONS.priceHistory)
      .where("modelId", "==", modelId)
      .get();
    const rows = snap.docs.map((doc) => {
      const d = doc.data();
      return {
        date: String(d.date),
        countryCode: String(d.countryCode),
        priceEUR: Number(d.priceEUR),
      };
    });
    return rows
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  } catch {
    return [];
  }
}

/** One snapshot per model+country+day (overwrites same-day rescrape). */
export async function appendPriceHistoryEntry(
  modelId: string,
  countryCode: string,
  priceEUR: number,
): Promise<void> {
  const db = getAdminDb();
  if (!db) {
    throw new Error("Firebase Admin is not configured");
  }

  const date = new Date().toISOString().slice(0, 10);
  const id = `${modelId}-${countryCode}-${date}`;
  await db
    .collection(COLLECTIONS.priceHistory)
    .doc(id)
    .set({
      id,
      modelId,
      countryCode,
      priceEUR,
      date,
      scrapedAt: Timestamp.now(),
    });
}
