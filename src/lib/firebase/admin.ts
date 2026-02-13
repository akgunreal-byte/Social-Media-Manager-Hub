import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function initAdmin() {
  if (!getApps().length) {
    const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
    if (!b64) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_B64");

    const serviceAccount = JSON.parse(
      Buffer.from(b64, "base64").toString("utf8")
    );

    initializeApp({ credential: cert(serviceAccount) });
  }
}

/** ✅ Auth only (what you already use) */
export function getAdminAuth() {
  initAdmin();
  return getAuth();
}

/** ✅ Firestore only (needed for menu control room API) */
export function getAdminDb() {
  initAdmin();
  return getFirestore();
}

/** ✅ Convenience wrapper (some routes may expect this) */
export function getAdmin() {
  initAdmin();
  return { auth: getAuth(), db: getFirestore() };
}
