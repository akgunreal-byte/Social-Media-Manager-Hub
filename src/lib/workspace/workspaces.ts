import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase/firebase-config";

export type WorkspaceSummary = {
  id: string;
  name: string;
  kind: "personal" | "team";
  role: "owner" | "admin" | "member";
  teamId: string;
};

/* ───────────────── ACTIVE POINTERS (users/{uid}) ───────────────── */

export async function getActiveWorkspaceId(uid: string) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data()?.activeWorkspaceId ?? null) : null;
}

export async function getActiveTeamId(uid: string) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data()?.activeTeamId ?? null) : null;
}

export async function setActiveWorkspaceId(uid: string, workspaceId: string) {
  if (!uid) throw new Error("uid is required");
  if (!workspaceId) throw new Error("workspaceId is required");

  await updateDoc(doc(db, "users", uid), {
    activeWorkspaceId: workspaceId,
    updatedAt: new Date(),
  });
}

export async function setActiveTeamAndWorkspaceId(
  uid: string,
  teamId: string,
  workspaceId: string
) {
  if (!uid) throw new Error("uid is required");
  if (!teamId) throw new Error("teamId is required");
  if (!workspaceId) throw new Error("workspaceId is required");

  await updateDoc(doc(db, "users", uid), {
    activeTeamId: teamId,
    activeWorkspaceId: workspaceId,
    updatedAt: new Date(),
  });
}

/* ───────────────── LIST WORKSPACES ───────────────── */

export async function listWorkspacesForUser(uid: string, teamId?: string) {
  if (!uid) return [] as WorkspaceSummary[];

  const tid = String(teamId || (await getActiveTeamId(uid)) || "").trim();
  if (!tid) return [] as WorkspaceSummary[];

  const wsCol = collection(db, "teams", tid, "workspaces");
  const wsSnaps = await getDocs(wsCol);

  if (wsSnaps.empty) return [] as WorkspaceSummary[];

  const rows = await Promise.all(
    wsSnaps.docs.map(async (wsDoc) => {
      const wsId = wsDoc.id;
      const ws = wsDoc.data() as DocumentData;

      const memberRef = doc(db, "teams", tid, "workspaces", wsId, "workspaceMembers", uid);
      const memSnap = await getDoc(memberRef);
      if (!memSnap.exists()) return null;

      const mem = memSnap.data() as any;
      if (String(mem.status ?? "active") !== "active") return null;

      const role = (String(mem.role ?? "member") as WorkspaceSummary["role"]) || "member";

      return {
        id: wsId,
        teamId: tid,
        name: String(ws?.name ?? "Workspace"),
        kind: (String(ws?.kind ?? "team") as WorkspaceSummary["kind"]) || "team",
        role,
      } satisfies WorkspaceSummary;
    })
  );

  const workspaces = rows.filter(Boolean) as WorkspaceSummary[];

  workspaces.sort((a, b) =>
    a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "personal" ? -1 : 1
  );

  return workspaces;
}

/* ───────────────── BACKWARDS COMPATIBILITY ───────────────── */

// Alias old name so workspaceSwitcher.tsx still works
export const listMyWorkspaces = listWorkspacesForUser;

/* ───────────────── CREATE WORKSPACE VIA API ───────────────── */

export async function createWorkspaceViaApi(params: {
  idToken: string;
  teamId: string;
  name: string;
}) {
  const { idToken, teamId, name } = params;

  const tid = String(teamId ?? "").trim();
  const nm = String(name ?? "").trim();

  if (!idToken) throw new Error("idToken is required");
  if (!tid) throw new Error("teamId is required");
  if (!nm) throw new Error("Workspace name is required");

  const res = await fetch("/api/workspace/create", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ teamId: tid, name: nm }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to create workspace (${res.status})`);
  }

  return data as { ok: true; teamId: string; workspaceId: string };
}
