import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  /** Optional — needed only if you initialize Firebase Analytics on the client. */
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

function hasClientConfig(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

let clientApp: FirebaseApp | null = null;

/** Browser / client SDK — only initializes when NEXT_PUBLIC_* vars are set. */
export function getFirebaseClientApp(): FirebaseApp | null {
  if (!hasClientConfig()) return null;
  if (clientApp) return clientApp;
  if (getApps().length === 0) {
    clientApp = initializeApp(firebaseConfig);
  } else {
    clientApp = getApps()[0]!;
  }
  return clientApp;
}

export function getFirebaseClientDb(): Firestore | null {
  const app = getFirebaseClientApp();
  if (!app) return null;
  return getFirestore(app);
}
