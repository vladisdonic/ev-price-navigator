import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";
import type { Subscriber } from "@/lib/types/models";

/** Placeholder — wire to Firestore when email alerts ship (Phase 3). */
export async function listSubscribers(): Promise<Subscriber[]> {
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection(COLLECTIONS.subscribers).limit(500).get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Subscriber));
}
