"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAuthContext } from '@/contexts/AuthContext';
import { auth } from '@/lib/firebase/firebase-config';

type Invite = {
  inviteId: string;
  teamId: string;
  status: string;
  fromEmail: string;
  message: string;
  createdAtLabel: string;
};

type BootstrapResponse = {
  ok: boolean;
  personalTeamId: string;
  activeTeamId: string;
  activeWorkspaceId: string;
  activeWorkflowId: string;
};

async function callBootstrap(teamId?: string): Promise<BootstrapResponse> {
  const u = auth.currentUser;
  if (!u) throw new Error("Please sign in to continue.");

  const token = await u.getIdToken();
  const res = await fetch("/api/workspace/bootstrap", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(teamId ? { teamId } : {}),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(data?.error ?? "Workspace update failed"));
  return data as BootstrapResponse;
}

function formatDateMaybe(v: any) {
  try {
    if (v?.toDate) return v.toDate().toLocaleString();
    return "";
  } catch {
    return "";
  }
}

async function apiPost(path: string, body: any) {
  const u = auth.currentUser;
  if (!u) throw new Error("Please sign in to continue.");
  const token = await u.getIdToken();

  const res = await fetch(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body ?? {}),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.ok === false) {
    throw new Error(String(data?.error ?? "Request failed"));
  }
  return data;
}

function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "good" | "warn" | "bad";
}) {
  const map: Record<string, React.CSSProperties> = {
    neutral: {
      background: "color-mix(in srgb, var(--surface2) 65%, transparent 35%)",
      border: "1px solid var(--border)",
      color: "var(--foreground)",
    },
    good: {
      background: "color-mix(in srgb, #10b981 18%, var(--surface) 82%)",
      border: "1px solid color-mix(in srgb, #10b981 35%, var(--border) 65%)",
      color: "var(--foreground)",
    },
    warn: {
      background: "color-mix(in srgb, var(--orange) 18%, var(--surface) 82%)",
      border: "1px solid color-mix(in srgb, var(--orange) 35%, var(--border) 65%)",
      color: "var(--foreground)",
    },
    bad: {
      background: "color-mix(in srgb, var(--danger) 14%, var(--surface) 86%)",
      border: "1px solid color-mix(in srgb, var(--danger) 35%, var(--border) 65%)",
      color: "var(--foreground)",
    },
  };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 900,
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...map[tone],
      }}
    >
      {children}
    </span>
  );
}

export default function Page() {
  const { user } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string>("");
  const [error, setError] = useState<string>("");

  const [invites, setInvites] = useState<Invite[]>([]);

  const signedIn = useMemo(() => Boolean(auth.currentUser || user), [user]);

  async function load() {
    setLoading(true);
    setError("");

    try {
      const u = auth.currentUser || user;
      if (!u) {
        setError("You’re not signed in.");
        return;
      }

      // Ensure user has baseline workspace pointers (safe)
      await callBootstrap();

      const data = await apiPost("/api/teams/invites/list-mine", {});
      const rows = Array.isArray(data?.invites) ? data.invites : [];

      setInvites(
        rows
          .map((x: any) => ({
            inviteId: String(x.inviteId ?? ""),
            teamId: String(x.teamId ?? ""),
            status: String(x.status ?? "pending"),
            fromEmail: String(x.fromEmail ?? ""),
            message: String(x.message ?? ""),
            createdAtLabel: formatDateMaybe(x.createdAt),
          }))
          .filter((r: Invite) => r.inviteId && r.teamId)
      );
    } catch (e: any) {
      setError(e?.message ?? "Failed to load invitations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function accept(inv: Invite) {
    try {
      setBusyId(inv.inviteId);
      setError("");
      await apiPost("/api/teams/invites/accept", { teamId: inv.teamId, inviteId: inv.inviteId });

      await load();
    } catch (e: any) {
      setError(e?.message ?? "Couldn’t accept invite.");
    } finally {
      setBusyId("");
    }
  }

  async function decline(inv: Invite) {
    try {
      setBusyId(inv.inviteId);
      setError("");

      await apiPost("/api/teams/invites/decline", { teamId: inv.teamId, inviteId: inv.inviteId });

      await load();
    } catch (e: any) {
      setError(e?.message ?? "Couldn’t decline invite.");
    } finally {
      setBusyId("");
    }
  }

  if (!signedIn) {
    return (
      <div
        className="ui-card"
        style={{
          padding: 14,
          borderColor: "color-mix(in srgb, var(--orange) 35%, var(--border) 65%)",
          background: "color-mix(in srgb, var(--orange) 12%, var(--surface) 88%)",
        }}
      >
        <div style={{ fontWeight: 950, marginBottom: 6 }}>You’re not signed in</div>
        <div style={{ opacity: 0.85, fontSize: 13 }}>
          Please go to <a className="ui-link" href="/login">login</a>.
        </div>
      </div>
    );
  }

  if (loading) return <div style={{ color: "var(--foreground)", opacity: 0.8 }}>Loading invitations…</div>;

  if (error)
    return (
      <div
        className="ui-card"
        style={{
          padding: 14,
          borderColor: "color-mix(in srgb, var(--danger) 35%, var(--border) 65%)",
          background: "color-mix(in srgb, var(--danger) 10%, var(--surface) 90%)",
        }}
      >
        <div style={{ fontWeight: 950, marginBottom: 6 }}>Something went wrong</div>
        <div style={{ fontSize: 13, opacity: 0.9 }}>{error}</div>
        <div style={{ marginTop: 10 }}>
          <button className="ui-btn ui-btn-secondary" onClick={load}>
            Retry
          </button>
        </div>
      </div>
    );

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {/* Header */}
      <div
        className="ui-card"
        style={{
          padding: 16,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          background:
            "radial-gradient(700px 160px at 10% 0%, color-mix(in srgb, var(--royal) 18%, transparent 82%), transparent 55%)," +
            "radial-gradient(700px 160px at 90% 10%, color-mix(in srgb, var(--orange) 18%, transparent 82%), transparent 60%)," +
            "linear-gradient(180deg, color-mix(in srgb, var(--surface2) 45%, transparent 55%), transparent)",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 950 }}>Invitations</h2>
            <Pill tone={invites.length ? "warn" : "neutral"}>{invites.length} pending</Pill>
          </div>

          <p style={{ marginTop: 8, fontSize: 13, opacity: 0.85 }}>
            Accept an invitation to join a team workspace. Decline if it’s not for you.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button className="ui-btn ui-btn-secondary" onClick={load} disabled={Boolean(busyId)}>
            Refresh
          </button>
        </div>
      </div>

      {/* List */}
      <div className="ui-card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ fontWeight: 950, fontSize: 14 }}>Pending Invitations</div>
          <div style={{ marginTop: 4, fontSize: 12, opacity: 0.8 }}>
            If you don’t see an invite you expect, ask the sender to re-send it to your current account email.
          </div>
        </div>

        <div style={{ padding: 14, display: "grid", gap: 10 }}>
          {invites.length === 0 ? (
            <div
              className="ui-card"
              style={{
                padding: 14,
                background: "color-mix(in srgb, var(--surface2) 35%, var(--surface) 65%)",
              }}
            >
              No pending invitations.
            </div>
          ) : (
            invites.map((inv) => {
              const busy = busyId === inv.inviteId;

              return (
                <div
                  key={inv.inviteId}
                  className="ui-card"
                  style={{
                    padding: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    background: "color-mix(in srgb, var(--surface2) 25%, var(--surface) 75%)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <div style={{ fontWeight: 950 }}>Team Invitation</div>
                        <Pill tone="neutral">Pending</Pill>
                      </div>

                      <div style={{ marginTop: 8, fontSize: 12, opacity: 0.85 }}>
                        Team ID:{" "}
                        <span
                          style={{
                            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                            fontWeight: 900,
                          }}
                        >
                          {inv.teamId}
                        </span>
                      </div>

                      {inv.fromEmail ? (
                        <div style={{ marginTop: 6, fontSize: 12, opacity: 0.85 }}>
                          From: <span style={{ fontWeight: 900 }}>{inv.fromEmail}</span>
                        </div>
                      ) : null}

                      {inv.createdAtLabel ? (
                        <div style={{ marginTop: 6, fontSize: 12, opacity: 0.75 }}>Sent: {inv.createdAtLabel}</div>
                      ) : null}
                    </div>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                      <button
                        disabled={busyId !== "" && !busy}
                        onClick={() => accept(inv)}
                        className="ui-btn"
                        style={{
                          borderColor: "color-mix(in srgb, var(--royal) 35%, var(--border) 65%)",
                          background: "var(--surface)",
                        }}
                      >
                        {busy ? "Working…" : "Accept"}
                      </button>

                      <button
                        disabled={busyId !== "" && !busy}
                        onClick={() => decline(inv)}
                        className="ui-btn ui-btn-secondary"
                        style={{
                          borderColor: "color-mix(in srgb, var(--danger) 30%, var(--border) 70%)",
                        }}
                      >
                        Decline
                      </button>
                    </div>
                  </div>

                  {inv.message ? (
                    <div
                      className="ui-card"
                      style={{
                        padding: 12,
                        background: "color-mix(in srgb, var(--surface2) 40%, var(--surface) 60%)",
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 950, marginBottom: 6, opacity: 0.85 }}>
                        Message
                      </div>
                      <div style={{ fontSize: 13, lineHeight: 1.35, opacity: 0.9 }}>{inv.message}</div>
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
