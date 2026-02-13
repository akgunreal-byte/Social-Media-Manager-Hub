import type { Firestore } from "firebase-admin/firestore";
import { PLAN_LIMITS, normalizePlan } from '@/lib/plans/limits';

type Args = { db: Firestore; uid: string };

function getLimit(plan: string) {
  const p = normalizePlan(plan);
  const lim = (PLAN_LIMITS as any)?.[p]?.teamsLimit;

  // fallback defaults if your PLAN_LIMITS is missing the field
  if (typeof lim === "number") return lim;
  if (p === "free") return 0;   // free: no extra teams (personal only)
  if (p === "standard") return 3;
  return -1; // premium
}

export async function assertCanCreateTeam({ db, uid }: Args) {
  const userRef = db.collection("users").doc(uid);
  const userSnap = await userRef.get();

  const user = userSnap.exists ? (userSnap.data() as any) : {};
  const plan = normalizePlan(String(user.tier ?? user.plan ?? "free"));

  const limit = getLimit(plan);
  if (limit === -1) return;

  const created = Number(user?.counts?.teamsCreated ?? 0);

  if (created >= limit) {
    throw new Error(
      `Team limit reached for plan "${plan}". Upgrade to create more teams.`
    );
  }
}
