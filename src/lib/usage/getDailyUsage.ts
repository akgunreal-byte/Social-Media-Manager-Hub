import { getFirestore } from "firebase-admin/firestore";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function getDailyUsage(uid: string) {
  const db = getFirestore(); // ✅ inside function

  const ref = db
    .collection("users")
    .doc(uid)
    .collection("usage")
    .doc(todayKey());

  const snap = await ref.get();

  if (!snap.exists) {
    return { summarizeCount: 0, rewriteCount: 0, hashtagCount: 0 };
  }

  const d = snap.data() ?? {};
  return {
    summarizeCount: d.summarizeCount ?? 0,
    rewriteCount: d.rewriteCount ?? 0,
    hashtagCount: d.hashtagCount ?? 0,
  };
}
