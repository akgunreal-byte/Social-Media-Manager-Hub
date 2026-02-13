import type { User } from "firebase/auth";

type BootstrapResult = {
  ok: true;
  activeTeamId: string;
  activeWorkspaceId: string;
  activeWorkflowId: string;
  needsOnboarding?: boolean;
};

export async function bootstrapWorkspace(user: User, teamId?: string): Promise<BootstrapResult> {
  const token = await user.getIdToken();

  const res = await fetch("/api/workspace/bootstrap", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(teamId ? { teamId } : {}),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(json?.error ?? "bootstrap failed"));

  return {
    ok: true,
    activeTeamId: String(json.activeTeamId ?? json.teamId ?? ""),
    activeWorkspaceId: String(json.activeWorkspaceId ?? ""),
    activeWorkflowId: String(json.activeWorkflowId ?? ""),
    needsOnboarding: Boolean(json.needsOnboarding),
  };
}
