import { db } from "./firebase-config";
import { collection, query, where, getDocs } from "firebase/firestore";

export const getMemberPermissions = async (userId: string, teamId: string) => {
  const q = query(
    collection(db, "members"),
    where("userId", "==", userId),
    where("teamId", "==", teamId)
  );

  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data();
};