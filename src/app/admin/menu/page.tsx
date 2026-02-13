"use client";

import React from "react";
import Link from "next/link";
import { SITE_ROUTES, type SiteRoute } from "@/generated/sitemap.generated";

/**
 * Menu page: renders "buttons" that are clickable links based on the generated sitemap.
 * - Uses SITE_ROUTES (auto-generated) so it stays in sync with your app routes.
 * - Excludes dynamic routes by default ([id]) to avoid broken navigation.
 */

type Group =
  | "Workspace"
  | "Workflow"
  | "Global Settings"
  | "Users"
  | "Admin"
  | "Public";

const GROUP_ORDER: Group[] = [
  "Workspace",
  "Workflow",
  "Global Settings",
  "Users",
  "Admin",
  "Public",
];

function isDynamic(href: string) {
  return href.includes("[");
}

function groupFor(route: SiteRoute): Group {
  // your generator already sets group, but keep safe fallback
  return (route.group as Group) ?? "Public";
}

function ButtonLink({
  href,
  title,
  desc,
  badge,
}: {
  href: string;
  title: string;
  desc?: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      prefetch
      className="ui-card"
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 10,
        padding: "12px 12px",
        textDecoration: "none",
        borderRadius: 16,
        border: "1px solid var(--border)",
        background: "var(--surface)",
        boxShadow: "var(--shadow)",
        minWidth: 0,
      }}
      aria-label={`Open ${title}`}
      title={href}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <div
            style={{
              fontWeight: 950,
              color: "var(--foreground)",
              fontSize: 13,
              lineHeight: 1.2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </div>

          {badge ? (
            <span
              style={{
                fontSize: 11,
                padding: "2px 8px",
                borderRadius: 999,
                background: "rgba(16,185,129,0.16)",
                border: "1px solid rgba(16,185,129,0.25)",
                color: "var(--foreground)",
                fontWeight: 900,
                whiteSpace: "nowrap",
              }}
            >
              {badge}
            </span>
          ) : null}
        </div>

        {desc ? (
          <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12, lineHeight: 1.5 }}>
            {desc}
          </div>
        ) : null}

        <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12 }}>
          {href}
        </div>
      </div>

      <span style={{ color: "var(--foreground)", fontWeight: 950, fontSize: 12, whiteSpace: "nowrap" }}>
        Open →
      </span>
    </Link>
  );
}

export default function Page() {
  // Exclude dynamic routes and non-menu routes you don’t want shown
  const routes = SITE_ROUTES.filter((r) => {
    if (isDynamic(r.href)) return false;
    // hide menu itself to avoid loop
    if (r.href === "/admin/menu") return false;
    // hide auth page in menu if you want
    // if (r.href === "/login") return false;
    return true;
  });

  // Group routes
  const grouped = GROUP_ORDER.map((group) => ({
    group,
    items: routes.filter((r) => groupFor(r) === group),
  })).filter((g) => g.items.length > 0);

  return (
    <div
      className="dash-overview"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 14,
        alignItems: "start",
        minWidth: 0,
      }}
    >
      <section
        className="dash-overview__main"
        style={{
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {/* Header */}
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
            Menu
          </div>

          <h2 style={{ margin: "6px 0 0", color: "var(--foreground)" }}>
            Project Links (Sitemap)
          </h2>

          <p style={{ marginTop: 8, color: "var(--muted)", fontSize: 13, lineHeight: 1.55 }}>
            Click any button to navigate. This list is generated from your app routes and stays in sync when you run
            <b> npm run gen:sitemap</b>.
          </p>
        </div>

        {/* Groups */}
        {grouped.map((g) => (
          <div key={g.group} className="ui-card" style={{ padding: 14 }}>
            <div
              style={{
                fontWeight: 950,
                color: "var(--foreground)",
                fontSize: 14,
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <span>{g.group}</span>
              <span style={{ color: "var(--muted)", fontSize: 12, fontWeight: 900 }}>
                {g.items.length} links
              </span>
            </div>

            <div
              style={{
                marginTop: 12,
                display: "grid",
                gap: 10,
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                alignItems: "start",
              }}
            >
              {g.items.map((r) => (
                <ButtonLink
                  key={r.href}
                  href={r.href}
                  title={r.label}
                  desc={r.file ? `Source: ${r.file}` : undefined}
                />
              ))}
            </div>
          </div>
        ))}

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
