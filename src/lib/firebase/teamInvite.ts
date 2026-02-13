import { setDoc, doc } from "firebase/firestore";
import { db } from "./firebase-config";

export async function inviteUser(email: string, teamId: string) {
  const inviteId = `${email}_${teamId}`;
  await setDoc(doc(db, "invites", inviteId), {
    email,
    teamId,
    status: "pending",
    createdAt: new Date()
  });
}