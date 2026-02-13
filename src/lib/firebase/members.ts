import { db } from "./firebase-config";
import { collection, query, where, getDocs } from "firebase/firestore";

export const getUserTeams = async (userId: string) => {
  const q = query(collection(db, "members"), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getTeamMembers = async (teamId: string) => {
  const q = query(collection(db, "members"), where("teamId", "==", teamId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};