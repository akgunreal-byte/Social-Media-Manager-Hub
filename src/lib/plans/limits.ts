export type Plan = "free" | "standard" | "premium";

export const PLAN_LIMITS: Record<Plan, { teamCreate: number; personalWorkspaces: number }> = {
  free: { teamCreate: 0, personalWorkspaces: 1 },
  standard: { teamCreate: 1, personalWorkspaces: 3 },
  premium: { teamCreate: 9999, personalWorkspaces: 9999 },
};

export function normalizePlan(v: any): Plan {
  const s = String(v ?? "free").toLowerCase();
  if (s === "standard" || s === "premium") return s;
  return "free";
}
