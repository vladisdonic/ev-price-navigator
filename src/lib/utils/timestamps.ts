import { Timestamp } from "firebase/firestore";

export function timestampFromIso(iso: string): Timestamp {
  return Timestamp.fromDate(new Date(iso));
}
