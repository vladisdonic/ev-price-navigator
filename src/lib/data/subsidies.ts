import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";
import type { Subsidy } from "@/lib/types/models";
import { timestampFromIso } from "@/lib/utils/timestamps";
import subsidiesSeed from "@/seed/subsidies.json";

type SubsidySeedRow = Omit<Subsidy, "validFrom" | "validTo"> & {
  validFrom: string;
  validTo: string | null;
};

function normalizeSubsidy(row: SubsidySeedRow): Subsidy {
  return {
    ...row,
    validFrom: timestampFromIso(row.validFrom),
    validTo: row.validTo ? timestampFromIso(row.validTo) : null,
  };
}

export async function getSubsidies(options?: {
  countryCode?: string;
  activeOnly?: boolean;
}): Promise<Subsidy[]> {
  const db = getAdminDb();
  const activeOnly = options?.activeOnly ?? true;
  const countryCode = options?.countryCode;

  if (!db) {
    let list = (subsidiesSeed as SubsidySeedRow[]).map(normalizeSubsidy);
    if (activeOnly) list = list.filter((s) => s.active);
    if (countryCode) list = list.filter((s) => s.countryCode === countryCode);
    return list;
  }

  const snap = await db.collection(COLLECTIONS.subsidies).get();
  let rows = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Subsidy));
  if (activeOnly) rows = rows.filter((s) => s.active);
  if (countryCode) rows = rows.filter((s) => s.countryCode === countryCode);
  return rows;
}
