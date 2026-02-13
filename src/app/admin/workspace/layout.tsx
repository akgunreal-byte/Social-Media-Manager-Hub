// app/admin/workspace/layout.tsx
import React from "react";
import Link from "next/link";
import WorkspaceTabs from "./WorkspaceTabs";

export default function WorkspaceLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <>
      <div style={{ display: "grid", gap: 14 }}>
        <section className="ui-card" style={{ padding: 0, overflow: "hidden" }}>
          {/* Header */}
          <header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 14,
              padding: "16px 18px",
              borderBottom: "1px solid var(--border)",
              background:
                "radial-gradient(700px 160px at 10% 0%, color-mix(in srgb, var(--primary) 18%, transparent 82%), transparent 55%)," +
                "radial-gradient(700px 160px at 90% 10%, color-mix(in srgb, var(--warning) 18%, transparent 82%), transparent 60%)," +
                "linear-gradient(180deg, color-mix(in srgb, var(--surface2) 45%, transparent 55%), transparent)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <div
                aria-hidden
                className="ui-card"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 14,
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "var(--shadow)",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  flex: "0 0 auto",
                }}
              >
                🧩
              </div>

              <div style={{ minWidth: 0 }}>
                <h1 style={{ margin: 0, fontSize: 18, fontWeight: 950, color: "var(--foreground)" }}>
                  Workspace
                </h1>
                <p style={{ marginTop: 6, fontSize: 13, opacity: 0.85, color: "var(--foreground)" }}>
                  Manage your workspaces, teams, and invitations.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <Link href="/admin/dashboard" className="ui-btn ui-btn-secondary" prefetch>
                ← Dashboard
              </Link>
              <Link href="/admin/workflow/article" className="ui-btn" prefetch>
                Create Post
              </Link>
            </div>
          </header>

          {/* Tabs */}
          <WorkspaceTabs />

          {/* Content */}
          <div style={{ padding: "16px 18px" }}>{children}</div>
        </section>
      </div>

      {/* ✅ Modal slot renders on top */}
      {modal}
    </>
  );
}
