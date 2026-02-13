"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";

import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';

import { useAuthContext } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase/firebase-config';

const WIKI_HOME_URL = "https://github.com/MutluRenegado/Social-Media-Manager-Docs/wiki/";

const ROUTES = {
  pricing: "/admin/settings/pricing",
  tiers: "/admin/settings/tiers",
  roles: "/admin/settings/roles",
  users: "/admin/settings/users",
  profile: "/admin/preferences/profile",
  notifications: "/admin/preferences/notifications",
};

type UserDoc = {
  email?: string | null;
  provider?: "password" | "google" | string;
  role?: "user" | "admin" | string;
  tier?: "free" | "standard" | "premium" | string;
  tierStatus?: string;
};

function titleCase(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function normalizeProvider(p?: string) {
  const v = titleCase(String(p ?? ""));
  return v.replace("Google.com", "Google").replace("Password", "Email");
}

export default function Users() {
  const { user } = useAuthContext();
  const [loading, setLoading] = useState(true);
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        if (!user?.uid) {
          if (mounted) {
            setUserDoc(null);
            setLoading(false);
          }
          return;
        }

        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);

        if (!mounted) return;

        setUserDoc((snap.exists() ? (snap.data() as any) : null) as UserDoc | null);
        setLoading(false);
      } catch {
        if (mounted) {
          setUserDoc(null);
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const email = user?.email ?? userDoc?.email ?? "—";
  const provider = normalizeProvider(userDoc?.provider ?? user?.providerData?.[0]?.providerId ?? "");
  const roleRaw = String(userDoc?.role ?? "user");
  const tierRaw = String(userDoc?.tier ?? "free");
  const tierStatusRaw = String(userDoc?.tierStatus ?? "active");

  const role = titleCase(roleRaw);
  const tier = titleCase(tierRaw);
  const tierStatus = titleCase(tierStatusRaw);

  const roleKey = roleRaw.toLowerCase();
  const tierKey = tierRaw.toLowerCase();

  const permissionSummary = useMemo(() => {
    const base = [
      "Create and manage your own content (articles, media, hashtags, links).",
      "View and edit your profile & notifications.",
      "Manage your subscription (if billing is enabled).",
    ];

    const rolePerms =
      roleKey === "admin"
        ? [
            "Manage platform settings (roles, tiers, pricing, users).",
            "Access all workspaces/teams you are a member of, including admin actions where permitted.",
            "Review and troubleshoot permission issues.",
          ]
        : [
            "Access is limited by your workspace role (Owner/Admin/Member) and your plan limits.",
            "You can only manage resources you have access to in the active workspace/team.",
          ];

    const planPerms =
      tierKey === "premium"
        ? ["Highest limits (often unlimited), best for heavy daily usage and teams/workspaces."]
        : tierKey === "standard"
          ? ["Higher daily limits, suitable for regular publishing workflows."]
          : ["Basic limits for trying the platform (upgrade to unlock higher usage)."];

    return { base, rolePerms, planPerms };
  }, [roleKey, tierKey]);

  const pills = useMemo(
    () => [
      { label: `Role: ${role}` },
      { label: `Plan: ${tier}` },
      { label: `Status: ${tierStatus}` },
    ],
    [role, tier, tierStatus]
  );

  const shinyLabel = useMemo(() => {
    const label = `Role: ${role} • Plan: ${tier} • Status: ${tierStatus}`;
    return label;
  }, [role, tier, tierStatus]);

  return (
    <AppPageTemplate
      title="Account"
      subtitle="View your account details, role, and what you can do."
      actions={
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Link className="ui-btn" href={ROUTES.roles}>
            Roles
          </Link>

          <Link className="ui-btn ui-btn-primary" href={ROUTES.pricing}>
            Manage plan
          </Link>

          {/* ✅ Bigger + shiny green */}
          <div
            aria-label="Account summary"
            title={shinyLabel}
            style={{
              marginLeft: 6,
              fontWeight: 950,
              fontSize: 16,
              letterSpacing: 0.2,
              padding: "8px 12px",
              borderRadius: 999,
              color: "#000000",
              background:
                "linear-gradient(180deg, rgba(0,255,123,.18) 0%, rgba(0,255,123,.06) 100%)",
              border: "1px solid rgba(0,255,123,.35)",
              boxShadow: "0 0 10px rgba(0,255,123,.45), 0 0 22px rgba(0,255,123,.25)",
              textShadow: "0 0 8px rgba(0,255,123,.7), 0 0 18px rgba(0,255,123,.35)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
            }}
          >
            {shinyLabel}
          </div>
        </div>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>
        {/* Documentation (keep wiki button only; no separate URL link) */}
        <SectionCard
          title="Documentation"
          subtitle="Quick help about accounts, roles, subscriptions, and getting started."
          right={
            <a className="ui-btn ui-btn-primary" href={WIKI_HOME_URL} target="_blank" rel="noreferrer">
              Open Wiki
            </a>
          }
        >
          <div className="ui-muted" style={{ fontSize: 13 }}>
            Need a walkthrough? Open the Wiki for guides, troubleshooting, and best practices.
          </div>
        </SectionCard>

        {/* Account details */}
        <SectionCard
          title="Account details"
          subtitle="Your sign-in method and subscription status."
          right={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="ui-btn" href={ROUTES.profile}>
                Profile
              </Link>
              <Link className="ui-btn" href={ROUTES.notifications}>
                Notifications
              </Link>
            </div>
          }
        >
          <div className="ui-grid">
            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 10 }}>
                <div style={{ fontWeight: 950 }}>Account</div>

                <div style={{ fontSize: 13, color: "rgba(15,23,42,.88)" }}>
                  <div>
                    <span className="ui-muted">Email:</span>{" "}
                    <span style={{ fontWeight: 900 }}>{email}</span>
                  </div>

                  <div style={{ marginTop: 6 }}>
                    <span className="ui-muted">Provider:</span>{" "}
                    <span style={{ fontWeight: 900 }}>{provider || "—"}</span>
                  </div>

                  <div style={{ marginTop: 6 }}>
                    <span className="ui-muted">User ID:</span>{" "}
                    <span style={{ fontWeight: 900 }}>
                      {user?.uid ? `${user.uid.slice(0, 6)}…${user.uid.slice(-6)}` : "—"}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 2 }}>
                  {pills.map((p) => (
                    <span key={p.label} className="ui-pill">
                      {p.label}
                    </span>
                  ))}
                </div>

                {loading ? (
                  <div className="ui-muted" style={{ fontSize: 12 }}>
                    Loading account details…
                  </div>
                ) : null}
              </div>
            </div>

            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 10 }}>
                <div style={{ fontWeight: 950 }}>Plan & billing</div>

                <div className="ui-muted" style={{ fontSize: 13 }}>
                  Your current plan affects daily limits and available features.
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <Link className="ui-btn ui-btn-primary" href={ROUTES.pricing}>
                    Upgrade / Manage plan
                  </Link>
                  <Link className="ui-btn" href={ROUTES.tiers}>
                    Tiers &amp; Limits
                  </Link>
                </div>

                <div className="ui-muted" style={{ fontSize: 12 }}>
                  If checkout is disabled, ask an admin to enable billing/Stripe in system settings.
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Role + permissions */}
        <SectionCard
          title="Role & permissions"
          subtitle="What you can do depends on your role, workspace membership, and plan."
        >
          <div className="ui-grid">
            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 10 }}>
                <div style={{ fontWeight: 950 }}>Permissions (based on your account)</div>

                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "rgba(15,23,42,.85)" }}>
                  {permissionSummary.base.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>

                <div style={{ height: 1, background: "rgba(15,23,42,.08)" }} />

                <div style={{ fontWeight: 950 }}>Role: {role}</div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "rgba(15,23,42,.85)" }}>
                  {permissionSummary.rolePerms.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>

                <div style={{ height: 1, background: "rgba(15,23,42,.08)" }} />

                <div style={{ fontWeight: 950 }}>Plan: {tier}</div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "rgba(15,23,42,.85)" }}>
                  {permissionSummary.planPerms.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>

                <div className="ui-muted" style={{ fontSize: 12 }}>
                  For workspace-specific permissions (Owner/Admin/Member), check your active Workspace membership.
                </div>
              </div>
            </div>

            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 10 }}>
                <div style={{ fontWeight: 950 }}>Helpful pages</div>
                <div className="ui-muted" style={{ fontSize: 13 }}>
                  Review your access and plan details here:
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <Link className="ui-btn" href={ROUTES.roles}>
                    Roles
                  </Link>
                  <Link className="ui-btn" href={ROUTES.users}>
                    Users
                  </Link>
                  <Link className="ui-btn" href={ROUTES.pricing}>
                    Pricing
                  </Link>
                  <Link className="ui-btn" href={ROUTES.tiers}>
                    Tiers &amp; Limits
                  </Link>
                </div>

                <div className="ui-muted" style={{ fontSize: 12 }}>
                  {loading
                    ? "Loading your profile…"
                    : user?.uid
                      ? "You’re signed in and ready to work."
                      : "Please sign in to view full account details."}
                </div>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </AppPageTemplate>
  );
}
