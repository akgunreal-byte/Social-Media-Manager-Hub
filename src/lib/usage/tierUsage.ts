import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase/firebase-config";
import { normalizePlan, PLAN_LIMITS, type Plan } from "@/lib/plans/limits";

export type Usage = {
  summarize: number;
  rewrite: number;
};

export type UserUsage = {
  tier: string;
  usage: Usage;
};

const DAILY_LIMITS: Record<Plan, Usage> = {
  free: { summarize: 0, rewrite: 0 },
  standard: { summarize: 10, rewrite: 0 },
  premium: { summarize: 50, rewrite: 20 },
};

export async function getUserUsage(uid: string): Promise<UserUsage> {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  const userData = userSnap.data();

  const plan = normalizePlan(userData?.plan);
  const tier = plan === "standard" ? "standard" : "business"; // standard = Pro Group, premium = Premium Group

  // Assume usage is stored in user document, reset daily or something
  const usage: Usage = userData?.usage || { summarize: 0, rewrite: 0 };

  return { tier, usage };
}

export async function canPerformAction(uid: string, action: "summarize" | "rewrite"): Promise<{ allowed: boolean; reason: string }> {
  const { tier, usage } = await getUserUsage(uid);
  const plan = tier === "standard" ? "standard" : "premium";
  const limits = DAILY_LIMITS[plan];

  if (usage[action] >= limits[action]) {
    return { allowed: false, reason: `Daily limit reached for ${action}. Upgrade to premium for more.` };
  }

  return { allowed: true, reason: "" };
}

export async function incrementUsage(uid: string, action: "summarize" | "rewrite"): Promise<void> {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    [`usage.${action}`]: increment(1),
  });
}
