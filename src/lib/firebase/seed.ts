import { setDoc, doc } from "firebase/firestore";
import { db } from "./firebase-config";

export async function seedBaseData() {
  await setDoc(doc(db, "tiers", "free"), { price: 0, dailySummaries: 1, hashtagsPerDay: 3 });
  await setDoc(doc(db, "tiers", "standard"), { price: 9.99, dailySummaries: 50, hashtagsPerDay: 200 });
  await setDoc(doc(db, "tiers", "premium"), { price: 29.99, unlimited: true });

  await setDoc(doc(db, "roles", "admin"), { manageUsers: true, manageBilling: true, useAI: true });
  await setDoc(doc(db, "roles", "member"), { manageUsers: false, manageBilling: false, useAI: true });
}