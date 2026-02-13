"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/firebase-config";
import { useAuthContext } from "@/contexts/AuthContext";


export default function AcceptInvitePage() {
  const params = useSearchParams();
  const router = useRouter();
  const inviteId = params.get("id");
  const { user } = useAuthContext();

  const accept = async () => {
    if (!inviteId || !user) return;

    const ref = doc(db, "invites", inviteId);
    const snap = await getDoc(ref);

    if (!snap.exists()) return;
    const invite = snap.data();

    const memberId = `${user.uid}_${invite.teamId}`;

    await setDoc(doc(db, "members", memberId), {
      userId: user.uid,
      teamId: invite.teamId,
      role: "member",
      joinedAt: new Date()
    });

    await updateDoc(ref, { status: "accepted" });
    router.push("/app");
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Join Team</h1>
      <button onClick={accept}>Accept Invite</button>
    </div>
  );
}