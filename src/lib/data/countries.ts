import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";
import type { Country } from "@/lib/types/models";
import countriesSeed from "@/seed/countries.json";

export async function getCountries(options?: { activeOnly?: boolean }): Promise<Country[]> {
  const db = getAdminDb();
  const activeOnly = options?.activeOnly ?? true;
  if (!db) {
    let list = countriesSeed as Country[];
    if (activeOnly) list = list.filter((c) => c.active);
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }

  const snap = await db.collection(COLLECTIONS.countries).orderBy("name").get();
  const rows = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Country));
  return activeOnly ? rows.filter((c) => c.active) : rows;
}

export async function getCountry(id: string): Promise<Country | null> {
  const db = getAdminDb();
  if (!db) {
    const found = (countriesSeed as Country[]).find((c) => c.id === id);
    return found ?? null;
  }

  const doc = await db.collection(COLLECTIONS.countries).doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Country;
}

export async function getCountriesWithSubsidies(): Promise<Country[]> {
  const countries = await getCountries();
  return countries.filter((c) => c.hasSubsidy);
}
