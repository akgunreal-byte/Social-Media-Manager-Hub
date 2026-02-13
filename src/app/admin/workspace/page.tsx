"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase/firebase-config";
import { useAuthContext } from "@/contexts/AuthContext";

import AppPageTemplate from "@/components/ui/AppPageTemplate";
import SectionCard from "@/components/ui/SectionCard";
import EntityHeroCard from "@/components/ui/EntityHeroCard";

type WorkspaceItem = {
  id: string;
  name?: string;
};

const ROUTES = {
  teamHub: "/admin/workspace/teams",
  workspaceHome: "/admin/workspace/home",
  activity: "/admin/activity",
};

export default function Page() {
  const { user } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);

  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [newWsName, setNewWsName] = useState("");
  const [creating, setCreating] = useState(false);
const [modalNotice, setModalNotice] = useState<string | null>(null);

  const [switchingWsId, setSwitchingWsId] = useState<string | null>(null);

  // ============================================================
  // CREATE WORKSPACE (WITH ACTION-ORIENTED NOTICE)
  // ============================================================

  async function createWorkspace() {
    try {

      // ✅ HERE IS YOUR MESSAGE WIRED IN
if (!activeTeamId) {
  setModalNotice(
    "To create a workspace, you need an active team. Please create or choose a team to continue."
  );
  return;
}

      const u = auth.currentUser;
      if (!u) throw new Error("Please sign in again.");

      setCreating(true);
      setErr(null);

      const token = await u.getIdToken();

      const res = await fetch("/api/workspace/create", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          teamId: activeTeamId,
          name: newWsName || "Workspace",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.ok) {
        throw new Error(String(data?.error ?? "Failed to create workspace"));
      }
setModalNotice(null);

      setCreateOpen(false);
      setNewWsName("");

      await reloadWorkspaces();

    } catch (e: any) {
      setErr(e?.message ?? "Failed to create workspace");
    } finally {
      setCreating(false);
    }
  }

  // ============================================================
  // SET ACTIVE WORKSPACE
  // ============================================================

  async function setActiveWorkspace(nextWorkspaceId: string) {
    try {
      if (!user?.uid) throw new Error("Please sign in again.");
      if (!activeTeamId) throw new Error("Choose a team first.");

      setSwitchingWsId(nextWorkspaceId);
      setErr(null);

      await updateDoc(doc(db, "users", user.uid), {
        activeTeamId,
        activeWorkspaceId: nextWorkspaceId,
        updatedAt: serverTimestamp(),
      });

      setActiveWorkspaceId(nextWorkspaceId);

    } catch (e: any) {
      setErr(e?.message ?? "Failed to set active workspace");
    } finally {
      setSwitchingWsId(null);
    }
  }

  // ============================================================
  // LOAD CONTEXT + WORKSPACES
  // ============================================================

  async function reloadWorkspaces() {
    if (!user?.uid) return;

    const uref = doc(db, "users", user.uid);
    const usnap = await getDoc(uref);

    const teamId = usnap.exists() ? (usnap.data() as any).activeTeamId ?? null : null;
    const wsId = usnap.exists() ? (usnap.data() as any).activeWorkspaceId ?? null : null;

    setActiveTeamId(teamId);
    setActiveWorkspaceId(wsId);

    if (!teamId) {
      setWorkspaces([]);
      return;
    }

    const q1 = query(collection(db, "teams", teamId, "workspaces"), limit(50));
    const snap = await getDocs(q1);

    const rows: WorkspaceItem[] = [];
    snap.forEach((d) => rows.push({ id: d.id, ...(d.data() as any) }));

    setWorkspaces(rows);
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setErr(null);

        if (!user?.uid) {
          setLoading(false);
          return;
        }

        if (!cancelled) await reloadWorkspaces();

      } catch (e: any) {
        if (!cancelled) setErr("Failed to load workspaces.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  // ============================================================
  // COMPUTED UI
  // ============================================================

  const activeWorkspaceName = useMemo(() => {
    const w = workspaces.find((x) => x.id === activeWorkspaceId);
    return w?.name || "Workspace";
  }, [workspaces, activeWorkspaceId]);

  const heroSubtitle = useMemo(() => {
    if (!activeTeamId) return "Create or select a team to start working.";
    if (!activeWorkspaceId) return "Team connected. Select a workspace to begin.";
    return `Active workspace selected`;
  }, [activeTeamId, activeWorkspaceId]);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <AppPageTemplate
      title="Workspace"
      subtitle="Your hub for teams and workspaces"
      iconRight="🏁"
    >
      <EntityHeroCard
        symbol="🧩"
        title={activeWorkspaceId ? activeWorkspaceName : "No active workspace"}
        subtitle={heroSubtitle}
        chips={[]}
        rightSlot={
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="ui-btn ui-btn-primary" href={ROUTES.workspaceHome}>
              🏁 Workspace Home
            </Link>

            <Link className="ui-btn ui-btn-secondary" href={ROUTES.activity}>
              📈 Activity
            </Link>

            <button
              className="ui-btn ui-btn-primary"
              onClick={() => setCreateOpen(true)}
            >
              New workspace
            </button>

            <Link className="ui-btn ui-btn-primary" href={ROUTES.teamHub}>
              Choose / Create Team
            </Link>
          </div>
        }
      />

      {/* ===================== NOTICE ===================== */}

      {err && (
        <div
          className="ui-card"
          style={{
            padding: 14,
            borderRadius: 16,
            border: "1px solid rgba(245,158,11,0.40)",
            background: "rgba(245,158,11,0.12)",
            fontSize: 13,
          }}
        >
          {err}
        </div>
      )}

      {/* ===================== CREATE MODAL ===================== */}

      {createOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.45)",
            display: "grid",
            placeItems: "center",
            zIndex: 9999,
          }}
          onClick={() => !creating && setCreateOpen(false)}
        >
          <div
            className="ui-card ui-card--front"
            style={{ width: 520, padding: 14 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontWeight: 950 }}>Create workspace</div>

            <input
              className="ui-input"
              style={{ marginTop: 12 }}
              value={newWsName}
             onChange={(e) => {
  setNewWsName(e.target.value);
  if (modalNotice) setModalNotice(null);
}}

              placeholder="Workspace name"
              disabled={creating}
            />
{modalNotice && (
  <div
    style={{
      marginTop: 8,
      padding: "10px 12px",
      borderRadius: 12,
      border: "1px solid rgba(245,158,11,0.40)",
      background: "rgba(245,158,11,0.12)",
      fontSize: 13,
      lineHeight: 1.4,
    }}
  >
    {modalNotice}
  </div>
)}

            <div style={{ marginTop: 12, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="ui-btn" onClick={() => setCreateOpen(false)}>
                Cancel
              </button>
              <button
                className="ui-btn ui-btn-primary"
                onClick={createWorkspace}
                disabled={creating}
              >
                {creating ? "Creating…" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== WORKSPACE LIST ===================== */}

      <SectionCard title="Workspaces" subtitle="Inside your active team">

        {loading ? (
          <div className="ui-muted">Loading…</div>
        ) : workspaces.length === 0 ? (
          <div className="ui-muted">
            First create or select a team, then create your first workspace.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {workspaces.map((w) => {
              const isActive = activeWorkspaceId === w.id;
              const isSwitching = switchingWsId === w.id;

              return (
                <div
                  key={w.id}
                  className="ui-card"
                  style={{
                    padding: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ fontWeight: 950 }}>
                    {w.name || "Workspace"}
                  </div>

                  <button
                    className={"ui-btn " + (isActive ? "ui-btn-secondary" : "ui-btn-primary")}
                    disabled={!activeTeamId || isSwitching}
                    onClick={() => setActiveWorkspace(w.id)}
                  >
                    {isActive ? "Active" : isSwitching ? "Setting…" : "Set active"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

      </SectionCard>
    </AppPageTemplate>
  );
}
