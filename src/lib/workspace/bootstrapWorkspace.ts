import type { User } from "firebase/auth";

/**
 * Bootstraps the user's default team/workspace/workflow.
 * Must be called AFTER user is signed in.
 */
export async function bootstrapWorkspace(user: User, teamId?: string) {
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

  if (!res.ok) {
    throw new Error(String(json?.error ?? "workspace bootstrap failed"));
  }

  const activeTeamId = String(json?.activeTeamId ?? json?.teamId ?? "");
  const activeWorkspaceId = String(json?.activeWorkspaceId ?? "");
  const activeWorkflowId = String(json?.activeWorkflowId ?? "");

  if (!activeTeamId || !activeWorkspaceId || !activeWorkflowId) {
    throw new Error(
      "Workspace bootstrap returned incomplete data (activeTeamId/activeWorkspaceId/activeWorkflowId)."
    );
  }

  return {
    ok: true as const,
    activeTeamId,
    activeWorkspaceId,
    activeWorkflowId,
  };
}
