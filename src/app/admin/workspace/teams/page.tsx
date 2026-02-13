"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, limit, query } from "firebase/firestore";

import { auth, db } from '@/lib/firebase/firebase-config';
import { useAuthContext } from '@/contexts/AuthContext';

import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';
import EntityHeroCard from '@/components/ui/EntityHeroCard';

type MemberRow = { uid: string; role?: "owner" | "admin" | "member" | string; status?: string };
type TeamDoc = { name?: string; kind?: "personal" | "team" | string; ownerUid?: string };

type PendingInvite = {
  inviteId: string;
  toEmail: string;
  message: string;
  createdAtLabel?: string;
};

function shortId(v: string | null, n = 12) {
  if (!v) return "—";
  if (v.length <= n) return v;
  return `${v.slice(0, n)}…`;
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

async function readUserPointers(uid: string) {
  const usnap = await getDoc(doc(db, "users", uid));
  const d = usnap.exists() ? (usnap.data() as any) : {};
  return {
    activeTeamId: String(d.activeTeamId ?? ""),
    personalTeamId: String(d.personalTeamId ?? `pt_${uid}`),
  };
}

export default function Page() {
  const { user } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string>("");

  const [activeTeamId, setActiveTeamId] = useState<string>("");
  const [personalTeamId, setPersonalTeamId] = useState<string>("");

  const [activeTeam, setActiveTeam] = useState<TeamDoc | null>(null);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [myRole, setMyRole] = useState<MemberRow["role"]>("member");

  // Invite + member cap
  const [memberLimit, setMemberLimit] = useState<number>(25);
  const [activeCount, setActiveCount] = useState<number>(0);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [canInvite, setCanInvite] = useState<boolean>(false);

  // Create team modal
  const [showCreate, setShowCreate] = useState(false);
  const [teamName, setTeamName] = useState("My Team");
  const [creating, setCreating] = useState(false);

  // Invite controls
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMsg, setInviteMsg] = useState("");
  const [inviting, setInviting] = useState(false);
  const [toast, setToast] = useState<string>("");

  const signedIn = useMemo(() => Boolean(user?.uid), [user?.uid]);

  async function load() {
    try {
      setLoading(true);
      setErr("");
      setToast("");

      if (!user?.uid) return;

      const pointers = await readUserPointers(user.uid);
      setActiveTeamId(pointers.activeTeamId);
      setPersonalTeamId(pointers.personalTeamId);

      const teamIdToShow = pointers.activeTeamId || pointers.personalTeamId;

      // team doc (top-level)
      const tSnap = await getDoc(doc(db, "teams", teamIdToShow));
      const t = tSnap.exists() ? (tSnap.data() as any) : {};
      setActiveTeam(t);

      // members (subcollection)
      const memRef = collection(db, "teams", teamIdToShow, "members");
      const memSnap = await getDocs(query(memRef, limit(25)));
      const rows: MemberRow[] = memSnap.docs.map((d) => ({ uid: d.id, ...(d.data() as any) }));
      setMembers(rows);

      const mine = rows.find((r) => r.uid === user.uid);
      setMyRole((mine?.role as any) || "member");

      // If this is a team (not personal), load member cap + pending invites via API
      const isPersonal = teamIdToShow === pointers.personalTeamId;
      if (!isPersonal) {
        try {
          const data = await apiPost("/api/teams/invites/list-team", { teamId: teamIdToShow });
          setActiveCount(
            Number(
              data?.activeCount ??
                rows.filter((x) => (x.status ?? "active") === "active").length
            )
          );
          setMemberLimit(Number(data?.memberLimit ?? 25));
          setCanInvite(Boolean(data?.canInvite));
          const p = Array.isArray(data?.pending) ? data.pending : [];
          setPendingInvites(
            p.map((x: any) => ({
              inviteId: String(x.inviteId ?? ""),
              toEmail: String(x.toEmail ?? ""),
              message: String(x.message ?? ""),
              createdAtLabel: formatDateMaybe(x.createdAt),
            }))
          );
        } catch {
          // If API fails, we still render the page.
          setActiveCount(rows.filter((x) => String(x.status ?? "active") === "active").length);
          setMemberLimit(25);
          setCanInvite(false);
          setPendingInvites([]);
        }
      } else {
        setActiveCount(rows.filter((x) => String(x.status ?? "active") === "active").length);
        setMemberLimit(25);
        setCanInvite(false);
        setPendingInvites([]);
      }
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load team.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  async function onCreateTeam() {
    try {
      setCreating(true);
      setErr("");
      const data = await apiPost("/api/workspace/create-team", { name: teamName });
      setToast(`Team created (${shortId(String(data?.teamId ?? ""), 14)}).`);
      setShowCreate(false);
      await load();
    } catch (e: any) {
      setErr(e?.message ?? "Could not create team");
    } finally {
      setCreating(false);
    }
  }

  async function onSendInvite(teamId: string) {
    try {
      setInviting(true);
      setErr("");
      const data = await apiPost("/api/teams/invites/create", {
        teamId,
        toEmail: inviteEmail,
        message: inviteMsg,
      });
      setToast(data?.deduped ? "Invite already pending (reused)." : "Invitation sent.");
      setInviteEmail("");
      setInviteMsg("");
      await load();
    } catch (e: any) {
      setErr(e?.message ?? "Could not send invite");
    } finally {
      setInviting(false);
    }
  }

  if (!signedIn) {
    return (
      <AppPageTemplate title="Teams">
        <div className="ui-card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 950 }}>You’re not signed in</div>
          <div className="ui-muted" style={{ fontSize: 13, marginTop: 6 }}>
            Please go to{" "}
            <a className="ui-link" href="/login">
              login
            </a>
            .
          </div>
        </div>
      </AppPageTemplate>
    );
  }

  if (loading) {
    return (
      <AppPageTemplate title="Teams">
        <div className="ui-card" style={{ padding: 14 }}>
          Loading teams…
        </div>
      </AppPageTemplate>
    );
  }

  const displayTeamId = activeTeamId || personalTeamId;
  const isPersonal = displayTeamId === personalTeamId;

  const teamNameDisplay =
    String(activeTeam?.name ?? "").trim() || (isPersonal ? "Personal Team" : "Team");
  const kind = String(activeTeam?.kind ?? (isPersonal ? "personal" : "team"));

  const shown = members.length;
  const memberCountLabel = isPersonal
    ? `${shown} member${shown === 1 ? "" : "s"} shown`
    : `${activeCount}/${memberLimit} active • ${shown} shown`;

  // ✅ Widgets/Bundles links (team scoped)
  const widgetsHref = `/admin/settings/widgets?scope=team&teamId=${encodeURIComponent(
    displayTeamId
  )}`;
  const bundlesHref = `/admin/settings/widgets?scope=team&teamId=${encodeURIComponent(
    displayTeamId
  )}#bundles`;

  return (
    <AppPageTemplate title="Teams">
      {/* Hero */}
      <EntityHeroCard
        symbol="🏛️"
        title={teamNameDisplay}
        subtitle={`Type: ${kind} • Team: ${shortId(displayTeamId, 16)} • ${memberCountLabel}`}
        chips={[
          { label: "Workspace", href: "/admin/workspace", icon: "🧩", desc: "Workspace hub" },
          { label: "Invites", href: "/admin/workspace/invites", icon: "✉️", desc: "See invites" },
          { label: "Roles", href: "/admin/settings/roles", icon: "🛡️", desc: "Permissions" },
          // ✅ NEW
          { label: "Widgets", href: widgetsHref, icon: "🧩", desc: "Enable features" },
          { label: "Bundles", href: bundlesHref, icon: "🎁", desc: "Save with packs" },
        ]}
        rightSlot={
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <button
              className="ui-btn ui-btn-primary"
              type="button"
              onClick={() => setShowCreate(true)}
            >
              Create team
            </button>
            <button className="ui-btn ui-btn-secondary" type="button" onClick={() => load()}>
              Refresh
            </button>
          </div>
        }
      />

      {/* Toast */}
      {toast ? (
        <div
          className="ui-card"
          style={{
            padding: 12,
            background: "color-mix(in srgb, #10b981 14%, var(--surface) 86%)",
          }}
        >
          <div style={{ fontWeight: 950 }}>✅ {toast}</div>
        </div>
      ) : null}

      {/* Error */}
      {err ? (
        <div
          className="ui-card"
          style={{
            padding: 14,
            borderColor: "color-mix(in srgb, var(--danger) 35%, var(--border) 65%)",
            background: "color-mix(in srgb, var(--danger) 10%, var(--surface) 90%)",
          }}
        >
          <div style={{ fontWeight: 950, marginBottom: 6 }}>Something went wrong</div>
          <div style={{ fontSize: 13, opacity: 0.9 }}>{err}</div>
        </div>
      ) : null}

      {/* ✅ Widgets & Bundles */}
      <SectionCard
        title="Widgets & Bundles"
        subtitle={
          isPersonal
            ? "Enable features for your personal workspace (solo mode)."
            : "Enable features for this team (shared across members)."
        }
      >
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="ui-btn ui-btn-primary" href={widgetsHref}>
            🧩 Manage widgets
          </Link>
          <Link className="ui-btn ui-btn-secondary" href={bundlesHref}>
            🎁 View bundles
          </Link>
          <Link className="ui-btn" href="/admin/settings/pricing">
            💳 Upgrade
          </Link>
        </div>

        <div className="ui-muted" style={{ fontSize: 13, marginTop: 10, lineHeight: 1.5 }}>
          Widgets are optional feature modules you can enable or disable. Bundles unlock multiple
          widgets at a discount.
        </div>
      </SectionCard>

      {/* Members */}
      <SectionCard title="Members" subtitle={isPersonal ? "Your personal team." : `Up to ${memberLimit} active members.`}>
        {members.length === 0 ? (
          <div className="ui-muted" style={{ fontSize: 13 }}>
            No members found (or you don’t have permission to read members yet).
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {members.map((m) => (
              <div
                key={m.uid}
                className="ui-card"
                style={{
                  padding: 12,
                  borderRadius: 16,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  background:
                    "linear-gradient(180deg, color-mix(in srgb, var(--surface2) 35%, transparent 65%), var(--surface))",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 950, display: "flex", gap: 8, alignItems: "center" }}>
                    <span aria-hidden>👤</span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {m.uid}
                    </span>
                    {m.uid === user?.uid ? (
                      <span
                        style={{
                          marginLeft: 6,
                          padding: "2px 8px",
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 950,
                          border: "1px solid var(--border)",
                          background: "color-mix(in srgb, var(--surface2) 55%, transparent 45%)",
                        }}
                      >
                        You
                      </span>
                    ) : null}
                  </div>
                  <div className="ui-muted" style={{ fontSize: 12, marginTop: 4 }}>
                    Role: {String(m.role ?? "member")} • Status: {String(m.status ?? "active")}
                  </div>
                </div>

                <div className="ui-muted" style={{ fontSize: 12 }}>
                  {m.role === "owner" ? "Owner" : m.role === "admin" ? "Admin" : "Member"}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Invite members */}
      {!isPersonal ? (
        <SectionCard
          title="Invite team members"
          subtitle={
            canInvite
              ? `Invite people by email. They will join the default workspace only. (${activeCount}/${memberLimit})`
              : `Only the team owner/admin can invite. (${activeCount}/${memberLimit})`
          }
        >
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 950 }}>Email</label>
              <input
                className="ui-input"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="member@example.com"
                disabled={!canInvite || inviting}
              />
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 950 }}>Message (optional)</label>
              <textarea
                className="ui-input"
                value={inviteMsg}
                onChange={(e) => setInviteMsg(e.target.value)}
                placeholder="Join my team to collaborate…"
                disabled={!canInvite || inviting}
                style={{ minHeight: 92, resize: "vertical" }}
              />
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                className="ui-btn ui-btn-primary"
                disabled={!canInvite || inviting || !inviteEmail.trim()}
                onClick={() => onSendInvite(displayTeamId)}
                type="button"
              >
                {inviting ? "Sending…" : "Send invite"}
              </button>
              <a className="ui-btn ui-btn-secondary" href="/admin/workspace/invites">
                View my invites
              </a>
            </div>

            {/* Pending invites list (owner/admin only) */}
            {myRole === "owner" || myRole === "admin" ? (
              <div
                className="ui-card"
                style={{
                  padding: 12,
                  background: "color-mix(in srgb, var(--surface2) 35%, var(--surface) 65%)",
                }}
              >
                <div style={{ fontWeight: 950, marginBottom: 8 }}>Pending invites</div>
                {pendingInvites.length === 0 ? (
                  <div className="ui-muted" style={{ fontSize: 13 }}>
                    No pending invites.
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    {pendingInvites.map((p) => (
                      <div key={p.inviteId} className="ui-card" style={{ padding: 10 }}>
                        <div style={{ fontWeight: 950 }}>{p.toEmail || "(email)"}</div>
                        {p.createdAtLabel ? (
                          <div className="ui-muted" style={{ fontSize: 12, marginTop: 4 }}>
                            Sent: {p.createdAtLabel}
                          </div>
                        ) : null}
                        {p.message ? (
                          <div className="ui-muted" style={{ fontSize: 12, marginTop: 6 }}>
                            {p.message}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </SectionCard>
      ) : null}

      {/* How it works */}
      <SectionCard title="How it works" subtitle="Personal or team-based collaboration">
        <div className="ui-muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
          <div style={{ marginBottom: 10 }}>
            <strong>Personal mode:</strong> you can work alone using your personal team/workspace.
          </div>
          <div style={{ marginBottom: 10 }}>
            <strong>Team mode:</strong> create a team, invite up to <strong>{memberLimit}</strong>{" "}
            active members, and collaborate in the default workspace.
          </div>
          <div>
            Inside a workspace, you use the workflow pages (Article → Media → Hashtags → Links →
            Calendar → Publishing).
          </div>
        </div>
      </SectionCard>

      {/* Create team modal */}
      {showCreate ? (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.45)",
            display: "grid",
            placeItems: "center",
            padding: 16,
            zIndex: 9999,
          }}
          onClick={() => (!creating ? setShowCreate(false) : null)}
        >
          <div
            className="ui-card"
            style={{ width: "min(560px, 100%)", padding: 14 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div style={{ fontWeight: 950, fontSize: 16 }}>Create a team</div>
              <button
                className="ui-btn ui-btn-secondary"
                type="button"
                onClick={() => setShowCreate(false)}
                disabled={creating}
              >
                Close
              </button>
            </div>

            <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 950 }}>Team name</label>
              <input
                className="ui-input"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="My Team"
                disabled={creating}
              />
              <div className="ui-muted" style={{ fontSize: 12 }}>
                After creating a team, you can invite members and collaborate.
              </div>
            </div>

            <div
              style={{
                marginTop: 14,
                display: "flex",
                gap: 10,
                justifyContent: "flex-end",
                flexWrap: "wrap",
              }}
            >
              <button
                className="ui-btn ui-btn-primary"
                type="button"
                onClick={onCreateTeam}
                disabled={creating}
              >
                {creating ? "Creating…" : "Create team"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AppPageTemplate>
  );
}
