import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let app: App | null = null;
let adminInitFailed = false;

function getPrivateKey(): string | undefined {
  const raw = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
  if (!raw) return undefined;
  return raw.replace(/\\n/g, "\n");
}

/**
 * Returns Firebase Admin app when service credentials are configured; otherwise null.
 * Use this for server-only code (Server Components, Route Handlers, scripts).
 */
export function getFirebaseAdminApp(): App | null {
  if (app) return app;
  if (adminInitFailed) return null;

  const projectId =
    process.env.FIREBASE_PROJECT_ID ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = getPrivateKey();

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  try {
    if (getApps().length === 0) {
      app = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    } else {
      app = getApps()[0]!;
    }
    return app;
  } catch (e) {
    adminInitFailed = true;
    console.error("[firebase-admin] init failed (invalid credentials or PEM?)", e);
    return null;
  }
}

export function getAdminDb(): Firestore | null {
  const a = getFirebaseAdminApp();
  if (!a) return null;
  return getFirestore(a);
}
