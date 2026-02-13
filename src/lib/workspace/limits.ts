// src/lib/workspace/limits.ts
export type Tier = "free" | "standard" | "premium";

export const WORKSPACE_LIMITS: Record<Tier, { maxOwnedWorkspaces: number }> = {
  free: { maxOwnedWorkspaces: 1 },      // 1 personal
  standard: { maxOwnedWorkspaces: 4 },  // 1 team + 3 personal
  premium: { maxOwnedWorkspaces: 9999 },// "unlimited"
};

export function normalizeTier(t: any): Tier {
  return t === "standard" || t === "premium" ? t : "free";
}
