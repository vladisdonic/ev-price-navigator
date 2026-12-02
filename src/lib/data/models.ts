import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";
import type { EVModel } from "@/lib/types/models";
import modelsSeed from "@/seed/models.json";

export async function getModels(options?: { activeOnly?: boolean }): Promise<EVModel[]> {
  const db = getAdminDb();
  const activeOnly = options?.activeOnly ?? true;
  if (!db) {
    let list = modelsSeed as EVModel[];
    if (activeOnly) list = list.filter((m) => m.active);
    return [...list].sort((a, b) => a.order - b.order);
  }

  const snap = await db.collection(COLLECTIONS.models).orderBy("order").get();
  const rows = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as EVModel));
  return activeOnly ? rows.filter((m) => m.active) : rows;
}

export async function getModelBySlug(slug: string): Promise<EVModel | null> {
  const db = getAdminDb();
  if (!db) {
    const found = (modelsSeed as EVModel[]).find((m) => m.slug === slug && m.active);
    return found ?? null;
  }

  const snap = await db
    .collection(COLLECTIONS.models)
    .where("slug", "==", slug)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0]!;
  return { id: doc.id, ...doc.data() } as EVModel;
}
