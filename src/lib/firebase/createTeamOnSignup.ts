import { setDoc, doc } from "firebase/firestore";
import { db } from "./firebase-config";

export async function createTeamForUser(userId: string) {
  const teamId = "team_" + userId;
  await setDoc(doc(db, "teams", teamId), {
    name: "My First Team",
    ownerId: userId,
    tierId: "free",
    status: "active",
    createdAt: new Date()
  });

  await setDoc(doc(db, "members", `${userId}_${teamId}`), {
    userId,
    teamId,
    role: "owner",
    joinedAt: new Date()
  });

  return teamId;
}