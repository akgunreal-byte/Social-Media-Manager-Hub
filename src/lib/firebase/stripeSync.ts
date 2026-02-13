import { setDoc, doc } from "firebase/firestore";
import { db } from "./firebase-config";

export async function syncSubscription(teamId: string, data: any) {
  await setDoc(doc(db, "subscriptions", teamId), data, { merge: true });
}