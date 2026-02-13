import { getFirestore } from "firebase-admin/firestore";

const db = getFirestore();

/**
 * Returns true if event already processed.
 * Otherwise marks it as processed.
 */
export async function markEventProcessed(eventId: string): Promise<boolean> {
  const ref = db.collection("stripeEvents").doc(eventId);
  const snap = await ref.get();

  if (snap.exists) {
    return true; // already handled
  }

  await ref.set({
    processedAt: new Date(),
  });

  return false;
}
