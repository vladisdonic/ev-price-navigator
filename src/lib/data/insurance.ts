import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/firebase/admin";
import type { InsuranceEstimate } from "@/lib/types/models";
import { timestampFromIso } from "@/lib/utils/timestamps";
import insuranceSeed from "@/seed/insurance.json";

type InsuranceSeedRow = Omit<InsuranceEstimate, "updatedAt"> & { updatedAt: string };

function normalizeInsurance(row: InsuranceSeedRow): InsuranceEstimate {
  return {
    ...row,
    updatedAt: timestampFromIso(row.updatedAt),
  };
}

export async function getInsuranceEstimates(options?: {
  modelId?: string;
  countryCode?: string;
}): Promise<InsuranceEstimate[]> {
  const db = getAdminDb();
  const { modelId, countryCode } = options ?? {};

  if (!db) {
    let list = (insuranceSeed as InsuranceSeedRow[]).map(normalizeInsurance);
    if (modelId) list = list.filter((i) => i.modelId === modelId);
    if (countryCode) list = list.filter((i) => i.countryCode === countryCode);
    return list;
  }

  const snap = await db.collection(COLLECTIONS.insurance).get();
  let rows = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as InsuranceEstimate));
  if (modelId) rows = rows.filter((i) => i.modelId === modelId);
  if (countryCode) rows = rows.filter((i) => i.countryCode === countryCode);
  return rows;
}
