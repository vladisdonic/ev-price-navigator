import { Timestamp } from "firebase-admin/firestore";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";
import type { ExchangeRate } from "@/lib/types/models";
import { timestampFromIso } from "@/lib/utils/timestamps";
import exchangeRatesSeed from "@/seed/exchangeRates.json";

type ExchangeRateSeedRow = Omit<ExchangeRate, "fetchedAt"> & { fetchedAt: string };

function normalizeExchangeRate(row: ExchangeRateSeedRow): ExchangeRate {
  return {
    ...row,
    fetchedAt: timestampFromIso(row.fetchedAt),
  };
}

/** Returns the latest exchange rate document by `date` (ISO `YYYY-MM-DD`), or null. */
export async function getLatestExchangeRate(): Promise<ExchangeRate | null> {
  const db = getAdminDb();
  if (!db) {
    const rows = (exchangeRatesSeed as ExchangeRateSeedRow[]).map(normalizeExchangeRate);
    if (rows.length === 0) return null;
    return rows.sort((a, b) => b.date.localeCompare(a.date))[0] ?? null;
  }

  const snap = await db
    .collection(COLLECTIONS.exchangeRates)
    .orderBy("date", "desc")
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0]!;
  return { id: doc.id, ...doc.data() } as ExchangeRate;
}

export async function saveExchangeRateSnapshot(snapshot: {
  date: string;
  rates: Record<string, number>;
  source: string;
}): Promise<void> {
  const db = getAdminDb();
  if (!db) {
    throw new Error("Firebase Admin is not configured");
  }

  const id = snapshot.date;
  await db.collection(COLLECTIONS.exchangeRates).doc(id).set({
    id,
    date: snapshot.date,
    rates: snapshot.rates,
    source: snapshot.source,
    fetchedAt: Timestamp.now(),
  });
}
