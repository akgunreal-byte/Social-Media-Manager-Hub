import { FieldValue, getFirestore } from "firebase-admin/firestore";

/**
 * Simple Firestore rate limit: maxRequests per 60s per uid.
 * Collection: rate_limits/{uid}:{windowKey}
 */
export async function rateLimit(uid: string, maxRequests = 20) {
  if (!uid) throw new Error("RATE_LIMIT_EXCEEDED");

  const db = getFirestore();
  const now = Date.now();
  const windowMs = 60_000;
  const windowKey = Math.floor(now / windowMs); // changes every minute
  const docId = `${uid}:${windowKey}`;

  const ref = db.collection("rate_limits").doc(docId);

  const count = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      tx.set(ref, {
        uid,
        windowKey,
        count: 1,
        createdAt: FieldValue.serverTimestamp(),
        expiresAt: new Date(now + windowMs * 2), // optional cleanup TTL
      });
      return 1;
    }

    const current = Number(snap.data()?.count ?? 0) + 1;
    tx.set(ref, { count: current }, { merge: true });
    return current;
  });

  if (count > maxRequests) {
    throw new Error("RATE_LIMIT_EXCEEDED");
  }
}
