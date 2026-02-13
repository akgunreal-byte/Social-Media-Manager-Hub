import type { Firestore } from "firebase-admin/firestore";
import { PLAN_LIMITS, normalizePlan } from '@/lib/plans/limits';

type Args = { db: Firestore; uid: string; teamId: string };

function getLimit(plan: string) {
  const p = normalizePlan(plan);
  const lim = (PLAN_LIMITS as any)?.[p]?.workspacesLimit;

  // fallback defaults if your PLAN_LIMITS is missing the field
  if (typeof lim === "number") return lim;
  if (p === "free") return 1;
  if (p === "standard") return 3;
  return -1; // premium
}

export async function assertCanCreateWorkspace({ db, uid, teamId }: Args) {
  const userRef = db.collection("users").doc(uid);
  const userSnap = await userRef.get();

  const user = userSnap.exists ? (userSnap.data() as any) : {};
  const plan = normalizePlan(String(user.tier ?? user.plan ?? "free"));

  const limit = getLimit(plan);
  if (limit === -1) return; // unlimited

  // count from user counters (cheap + stable)
  const created = Number(user?.counts?.workspacesCreated ?? 0);

  if (created >= limit) {
    throw new Error(
      `Workspace limit reached for plan "${plan}". Upgrade to create more workspaces.`
    );
  }

  // Optional: enforce "free can only create in personal team"
  if (plan === "free" && !String(teamId).startsWith("pt_")) {
    throw new Error(`Free plan can only use the personal workspace.`);
  }
}
