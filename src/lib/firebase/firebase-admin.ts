// src/lib/firebase/firebase-admin.ts
import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

type AdminBundle = {
  app: App;
  auth: Auth;
  db: Firestore;
};

declare global {
  // Cache the admin bundle across hot reloads in Next.js
  // eslint-disable-next-line no-var
  var __adminBundle: AdminBundle | undefined;
}

/**
 * Decode service account from environment variable
 */
function getServiceAccount() {
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
  if (!b64) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_B64 in environment");

  try {
    return JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
  } catch (err) {
    throw new Error("Failed to parse FIREBASE_SERVICE_ACCOUNT_B64");
  }
}

/**
 * Get Admin SDK bundle (Firestore + Auth + App), cached globally
 */
export function getAdmin(): AdminBundle {
  if (globalThis.__adminBundle) return globalThis.__adminBundle;

  const app =
    getApps().length > 0
      ? getApp()
      : initializeApp({ credential: cert(getServiceAccount()) });

  // Admin SDK Firestore: do NOT use ignoreUndefinedProperties
  const db = getFirestore(app);

  const auth = getAuth(app);

  globalThis.__adminBundle = { app, auth, db };
  return globalThis.__adminBundle;
}

/**
 * Verify user from request headers
 */
export async function requireUser(req: Request) {
  const header = req.headers.get("authorization") || "";
  if (!header.startsWith("Bearer ")) {
    throw new Error("Missing Authorization header: Bearer <ID_TOKEN>");
  }

  const idToken = header.slice("Bearer ".length).trim();
  const { auth } = getAdmin();

  const decoded = await auth.verifyIdToken(idToken);
  return { uid: decoded.uid, decoded, idToken };
}
