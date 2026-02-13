import { doc, setDoc } from "firebase/firestore";
import { db } from "./firebase-config";
import { sendTeamInvite } from "../email/sendInvite";

export async function createInvite(email: string, teamId: string) {
  const inviteId = crypto.randomUUID();

  await setDoc(doc(db, "invites", inviteId), {
    email,
    teamId,
    status: "pending",
    createdAt: new Date()
  });

  const link = `${process.env.NEXT_PUBLIC_APP_URL}/accept-invite?id=${inviteId}`;
  await sendTeamInvite(email, link);
}