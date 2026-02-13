import { FieldValue, getFirestore } from "firebase-admin/firestore";

function todayKey() {
  // YYYY-MM-DD (UTC). If you want Istanbul-local day, tell me and I'll adjust.
  return new Date().toISOString().slice(0, 10);
}

export type UsageFeature = "summarize" | "rewrite" | "hashtag";

const FIELD_BY_FEATURE: Record<UsageFeature, string> = {
  summarize: "summarizeCount",
  rewrite: "rewriteCount",
  hashtag: "hashtagCount",
};

/**
 * Increments daily usage counters under:
 * users/{uid}/usage/{YYYY-MM-DD}
 *
 * Fields:
 * - summarizeCount
 * - rewriteCount
 * - hashtagCount
 * - updatedAt
 */
export async function incrementUsage(uid: string, feature: UsageFeature) {
  if (!uid) throw new Error("incrementUsage: uid is required");

  const db = getFirestore(); // ✅ IMPORTANT: inside function (avoids init-order crashes)
  const field = FIELD_BY_FEATURE[feature];

  const ref = db
    .collection("users")
    .doc(uid)
    .collection("usage")
    .doc(todayKey());

  await ref.set(
    {
      [field]: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}
