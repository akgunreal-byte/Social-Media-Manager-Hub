"use client";

import React from "react";
import Link from "next/link";

/* ---------------------------------------------------
   Small reusable UI blocks
--------------------------------------------------- */

function Card({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="ui-card" style={{ padding: 14 }}>
      <div style={{ fontWeight: 950, color: "var(--foreground)", fontSize: 14 }}>
        {title}
      </div>

      {desc && (
        <div
          style={{
            marginTop: 6,
            color: "var(--muted)",
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          {desc}
        </div>
      )}

      {children && <div style={{ marginTop: 12 }}>{children}</div>}
    </div>
  );
}

function ActionLink({
  href,
  label,
  note,
  badge,
}: {
  href: string;
  label: string;
  note?: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      prefetch
      className="ui-card"
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 10,
        padding: 12,
        textDecoration: "none",
        borderRadius: 16,
        border: "1px solid var(--border)",
        background: "var(--surface)",
        boxShadow: "var(--shadow)",
        minWidth: 0,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              fontWeight: 950,
              fontSize: 13,
              color: "var(--foreground)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </div>

          {badge && (
            <span
              style={{
                fontSize: 11,
                padding: "2px 8px",
                borderRadius: 999,
                background: "rgba(16,185,129,0.16)",
                border: "1px solid rgba(16,185,129,0.25)",
                fontWeight: 900,
              }}
            >
              {badge}
            </span>
          )}
        </div>

        {note && (
          <div
            style={{
              marginTop: 6,
              color: "var(--muted)",
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            {note}
          </div>
        )}

        <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12 }}>
          {href}
        </div>
      </div>

      <span style={{ fontWeight: 950, fontSize: 12 }}>
        Open →
      </span>
    </Link>
  );
}

function Tip({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="ui-card"
      style={{
        padding: 12,
        border: "1px dashed var(--border)",
        background: "color-mix(in srgb, var(--surface) 80%, transparent 20%)",
      }}
    >
      <div style={{ fontWeight: 950, fontSize: 12 }}>
        {title}
      </div>

      <div
        style={{
          marginTop: 6,
          color: "var(--muted)",
          fontSize: 12,
          lineHeight: 1.6,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------
   Main Page
--------------------------------------------------- */

export default function StartHerePage() {
  return (
    <div
      className="dash-overview"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: 14,
        minWidth: 0,
      }}
    >
      <section
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          minWidth: 0,
        }}
      >

        {/* ================= HERO ================= */}

        <div className="ui-card" style={{ padding: 14 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 900,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: 0.6,
            }}
          >
            Start Working
          </div>

          <h2 style={{ marginTop: 6 }}>
            Your workflow (from zero → publishing)
          </h2>

          <p
            style={{
              marginTop: 8,
              color: "var(--muted)",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            This app is <b>workspace-based</b>. A workspace is your project container
            (campaign, client, brand, channel, or content plan).
            <br />
            <b>Nothing is created until you select a workspace.</b>
          </p>

          {/* Docs + Start Here row */}
          <div
            style={{
              marginTop: 12,
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
            }}
          >
            <Link
              href="/docs"
              className="ui-card"
              style={{
                padding: "10px 12px",
                borderRadius: 14,
                textDecoration: "none",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                boxShadow: "var(--shadow)",
                fontWeight: 950,
                fontSize: 12,
              }}
            >
              📘 Documentation
            </Link>

            <Link
              href="/dev/docs"
              className="ui-card"
              style={{
                padding: "10px 12px",
                borderRadius: 14,
                textDecoration: "none",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                boxShadow: "var(--shadow)",
                fontWeight: 950,
                fontSize: 12,
              }}
            >
              🛠 Developer Docs
            </Link>

            <Link
              href="/admin/start/create"
              className="ui-card"
              style={{
                padding: "10px 14px",
                borderRadius: 14,
                textDecoration: "none",
                border: "1px solid var(--border)",
                background: "color-mix(in srgb, var(--primary) 14%, var(--surface) 86%)",
                boxShadow: "var(--shadow)",
                fontWeight: 950,
                fontSize: 12,
              }}
            >
              🚀 Start Here
            </Link>
          </div>

          {/* Tips */}
          <div
            style={{
              marginTop: 12,
              display: "grid",
              gap: 10,
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            }}
          >
            <Tip title="Best practice">
              Create one workspace per project (example: Brand – Platform – Month).
            </Tip>

            <Tip title="Important">
              If this page feels empty, you probably haven’t selected a workspace yet.
            </Tip>

            <Tip title="Teams">
              Use teams only when collaboration is needed.
            </Tip>
          </div>
        </div>

        {/* ================= STEP 1 ================= */}

        <Card title="Step 1 — Create or select a workspace" desc="Everything begins here.">
          <div
            style={{
              display: "grid",
              gap: 10,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            }}
          >
            <ActionLink
              href="/admin/workspace"
              label="Workspaces"
              note="Create or select a workspace"
              badge="Start"
            />

            <ActionLink
              href="/admin/workspace/teams"
              label="Teams"
              note="Shared collaboration spaces"
            />

            <ActionLink
              href="/admin/workspace/home"
              label="Workspace Home"
              note="Main working area"
              badge="Main"
            />
          </div>
        </Card>

        {/* ================= STEP 2 ================= */}

        <Card title="Step 2 — Add your first items" desc="Create content pieces inside your workspace.">
          <div
            style={{
              display: "grid",
              gap: 10,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            }}
          >
            <ActionLink href="/admin/workflow/article" label="Article Manager" note="Store and chunk long content" />
            <ActionLink href="/admin/workflow/media" label="Media Manager" note="Upload and organize assets" />
            <ActionLink href="/admin/workflow/hashtags" label="Hashtag Manager" note="Generate and reuse hashtag sets" />
            <ActionLink href="/admin/workflow/links" label="Link Manager" note="Store references and URLs" />
          </div>
        </Card>

        {/* ================= STEP 3 ================= */}

        <Card title="Step 3 — Plan & publish" desc="Schedule content and finalize publishing.">
          <div
            style={{
              display: "grid",
              gap: 10,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            }}
          >
            <ActionLink href="/admin/workflow/timing" label="Calendar" note="Plan schedules" badge="Plan" />
            <ActionLink href="/admin/workflow/publishing" label="Publishing Manager" note="Finalize & export" badge="Finish" />
            <ActionLink href="/admin/activity" label="Activity Map" note="Track workspace actions" badge="NEW" />
          </div>
        </Card>

        {/* ================= STEP 4 ================= */}

        <Card title="Step 4 — Collaborate (optional)" desc="Invite others and share workspaces.">
          <div
            style={{
              display: "grid",
              gap: 10,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            }}
          >
            <ActionLink href="/admin/workspace/teams" label="Teams" note="Create or join teams" badge="Optional" />
            <ActionLink href="/admin/workspace/invites" label="Invitations" note="Manage invites" />
          </div>
        </Card>

        {/* ================= FOOTER ================= */}

        <div className="ui-card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 950, fontSize: 14 }}>Notes</div>

          <ul
            style={{
              marginTop: 10,
              paddingLeft: 18,
              color: "var(--muted)",
              fontSize: 12,
              lineHeight: 1.8,
            }}
          >
            <li>Select a workspace before creating anything.</li>
            <li>Use clear naming to stay organized.</li>
            <li>Teams are optional for solo work.</li>
          </ul>

          <div style={{ marginTop: 12 }}>
            <Link
              href="/admin/dashboard"
              className="ui-card"
              style={{
                display: "inline-flex",
                padding: "10px 12px",
                borderRadius: 14,
                border: "1px solid var(--border)",
                background: "var(--surface)",
                boxShadow: "var(--shadow)",
                textDecoration: "none",
                fontWeight: 950,
                fontSize: 12,
              }}
            >
              ← Back to Overview
            </Link>
          </div>
        </div>

        <style>{`
          @media (max-width: 1100px) {
            .dash-overview {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>

      </section>
    </div>
  );
}
