import { config } from "dotenv";
import { resolve } from "node:path";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminApp } from "../src/lib/firebase/admin";
import { COLLECTIONS } from "../src/lib/firebase/collections";
import models from "../src/seed/models.json";
import countries from "../src/seed/countries.json";
import subsidies from "../src/seed/subsidies.json";
import exchangeRates from "../src/seed/exchangeRates.json";
import { getCompleteSeedPrices } from "../src/lib/data/prices-seed";
import insurance from "../src/seed/insurance.json";

config({ path: resolve(process.cwd(), ".env.local") });

async function main() {
  const app = getFirebaseAdminApp();
  if (!app) {
    console.error(
      "Firebase Admin is not configured. Add FIREBASE_PROJECT_ID (or NEXT_PUBLIC_FIREBASE_PROJECT_ID), FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY to .env.local.",
    );
    process.exit(1);
  }

  const db = getFirestore(app);
  const now = Timestamp.now();

  for (const m of models) {
    await db
      .collection(COLLECTIONS.models)
      .doc(m.id)
      .set({
        ...m,
        createdAt: now,
        updatedAt: now,
      });
  }
  console.log(`Seeded ${models.length} models.`);

  for (const c of countries) {
    await db.collection(COLLECTIONS.countries).doc(c.id).set(c);
  }
  console.log(`Seeded ${countries.length} countries.`);

  for (const s of subsidies) {
    const row = s as {
      id: string;
      validFrom: string;
      validTo: string | null;
      [key: string]: unknown;
    };
    await db
      .collection(COLLECTIONS.subsidies)
      .doc(row.id)
      .set({
        ...row,
        validFrom: Timestamp.fromDate(new Date(row.validFrom)),
        validTo: row.validTo ? Timestamp.fromDate(new Date(row.validTo)) : null,
      });
  }
  console.log(`Seeded ${subsidies.length} subsidies.`);

  const prices = getCompleteSeedPrices();
  for (const p of prices) {
    await db.collection(COLLECTIONS.prices).doc(p.id).set({
      ...p,
      scrapedAt: p.scrapedAt,
    });
  }
  console.log(`Seeded ${prices.length} prices (full grid + overrides from prices.json).`);

  for (const r of exchangeRates) {
    const row = r as { id: string; fetchedAt: string; [key: string]: unknown };
    await db
      .collection(COLLECTIONS.exchangeRates)
      .doc(row.id)
      .set({
        ...row,
        fetchedAt: Timestamp.fromDate(new Date(row.fetchedAt)),
      });
  }
  console.log(`Seeded ${exchangeRates.length} exchange rate rows.`);

  for (const ins of insurance) {
    const row = ins as { id: string; updatedAt: string; [key: string]: unknown };
    await db
      .collection(COLLECTIONS.insurance)
      .doc(row.id)
      .set({
        ...row,
        updatedAt: Timestamp.fromDate(new Date(row.updatedAt)),
      });
  }
  console.log(`Seeded ${insurance.length} insurance estimates.`);

  console.log("Seed completed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
