import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/firebase-config";

export async function incrementUsage(uid: string, type: "summary" | "rewrite") {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) return;

  const data = snap.data();

  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);

  const daily = data.dailyUsage || {};
  const monthly = data.monthlyUsage || {};

  if (daily.date !== today) {
    daily.date = today;
    daily.summaries = 0;
    daily.rewrites = 0;
  }

  if (monthly.month !== month) {
    monthly.month = month;
    monthly.totalActions = 0;
  }

  if (type === "summary") daily.summaries++;
  if (type === "rewrite") daily.rewrites++;

  monthly.totalActions++;

  await updateDoc(ref, {
    dailyUsage: daily,
    monthlyUsage: monthly
  });
}
