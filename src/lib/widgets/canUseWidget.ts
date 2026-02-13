export type TeamDoc = {
  kind?: "team" | "personal";
  billing?: { status?: "active" | "inactive" | string; plan?: string };
  settings?: { enabledWidgets?: string[] };
};

export type UserDoc = {
  settings?: { enabledWidgets?: string[] };
};

export function canUseWidget(params: {
  widgetId: string;
  user?: UserDoc | null;
  team?: TeamDoc | null;     // current workspace/team doc (if kind === "team")
}) {
  const { widgetId, user, team } = params;

  // Team override: active Team plan + "*" unlocks everything
  if (team?.kind === "team") {
    const teamWidgets = team.settings?.enabledWidgets || [];
    const status = team.billing?.status || "inactive";

    if (status === "active" && teamWidgets.includes("*")) return true;
    if (status === "active" && teamWidgets.includes(widgetId)) return true;

    // if team is inactive, fall back to user personal entitlements (optional)
  }

  // Personal widgets
  const userWidgets = user?.settings?.enabledWidgets || [];
  return userWidgets.includes(widgetId);
}
