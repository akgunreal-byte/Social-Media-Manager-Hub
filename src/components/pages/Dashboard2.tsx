"use client";

import React from "react";
import Link from "next/link";

type WidgetItem = { title: string; desc: string; href: string; icon: string };
type WidgetGroup = { title: string; items: WidgetItem[] };

const WIDGETS: WidgetGroup[] = [
  {
    title: "Workflow",
    items: [
      {
        title: "Article Manager",
        desc: "Paste & chunk long articles, recall later.",
        href: "/admin/workflow/article",
        icon: "📝",
      },
      { title: "Media Manager", desc: "Manage images and media assets.", href: "/admin/workflow/media", icon: "🖼️" },
      { title: "Hashtag Manager", desc: "Generate and manage hashtags.", href: "/admin/workflow/hashtags", icon: "#️⃣" },
      { title: "Link Manager", desc: "Manage links and references.", href: "/admin/workflow/links", icon: "🔗" },
      { title: "Timing Manager", desc: "Calendar + scheduling rules + queue.", href: "/admin/workflow/timing", icon: "🗓️" },
      { title: "Publishing Manager", desc: "Finalize and publish content.", href: "/admin/workflow/publishing", icon: "🚀" },
    ],
  },
  {
    title: "Users",
    items: [
      { title: "Profile", desc: "Your profile & account info.", href: "/admin/preferences/profile", icon: "👤" },
      { title: "Notifications", desc: "Alerts and preferences.", href: "/admin/preferences/notifications", icon: "🔔" },
    ],
  },
  {
    title: "Global Settings",
    items: [
      { title: "Users", desc: "User list and management.", href: "/admin/settings/users", icon: "👥" },
      { title: "Roles & Permissions", desc: "Roles and permissions.", href: "/admin/settings/roles", icon: "🛡️" },
      { title: "Tiers & Limits", desc: "Plans and daily limits.", href: "/admin/settings/tiers", icon: "💳" },
      { title: "Pricing", desc: "Pricing & tier mapping.", href: "/admin/settings/pricing", icon: "🏷️" },
      { title: "System Settings", desc: "General system settings.", href: "/admin/settings/system", icon: "⚙️" },
    ],
  },
];

function WidgetLink({ title, desc, href, icon }: WidgetItem) {
  return (
    <Link
      href={href}
      className="ui-card"
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 10,
        padding: "10px 12px",
        textDecoration: "none",
        minWidth: 0,
        position: "relative",
        zIndex: 1, // ✅ protect from accidental overlap
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0 }}>
        <span
          aria-hidden
          style={{
            width: 28,
            height: 28,
            borderRadius: 10,
            display: "grid",
            placeItems: "center",
            background: "rgba(15, 23, 42, 0.06)",
            flex: "0 0 auto",
            fontSize: 14,
          }}
        >
          {icon}
        </span>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 950,
              color: "var(--foreground)", // ✅ was var(--fg)
              fontSize: 13,
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </div>

          <div
            style={{
              marginTop: 3,
              fontSize: 12,
              color: "var(--muted)",
              lineHeight: 1.25,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {desc}
          </div>

          <div
            style={{
              marginTop: 3,
              fontSize: 12,
              fontWeight: 900,
              color: "#2563eb",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {href}
          </div>
        </div>
      </div>

      <span style={{ color: "#2563eb", fontWeight: 950, fontSize: 12, whiteSpace: "nowrap" }}>Open →</span>
    </Link>
  );
}

function WidgetPage({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: WidgetItem[];
}) {
  return (
    <section
      className="ui-card"
      style={{
        scrollSnapAlign: "start",
        flex: "0 0 100%",
        padding: 12,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 950,
              fontSize: 14,
              color: "var(--foreground)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </div>
          <div style={{ marginTop: 4, color: "var(--muted)", fontSize: 12, lineHeight: 1.2 }}>
            {subtitle}
          </div>
        </div>

        <span style={{ fontSize: 11, fontWeight: 900, color: "var(--muted)", whiteSpace: "nowrap" }}>
          Scroll ←
        </span>
      </div>

      {/* ✅ internal scroll ONLY if needed */}
      <div
        style={{
          overflowY: "auto",
          display: "grid",
          gap: 10,
          paddingRight: 4,
          // ✅ keeps right rail compact & avoids page scroll
          maxHeight: "calc(100vh - 260px)",
        }}
      >
        {items.map((it) => (
          <WidgetLink key={it.href} {...it} />
        ))}
      </div>
    </section>
  );
}

/** Right side pager: multiple pages, scroll RIGHT -> LEFT */
function RightWidgetsPager() {
  const pages = [
    {
      key: "workflow",
      title: "Workflow",
      subtitle: "Create → media → hashtags → links → timing → publish.",
      items: WIDGETS.find((g) => g.title === "Workflow")?.items ?? [],
    },
    {
      key: "users",
      title: "Users",
      subtitle: "Profile, notifications, account preferences.",
      items: WIDGETS.find((g) => g.title === "Users")?.items ?? [],
    },
    {
      key: "global",
      title: "Global Settings",
      subtitle: "Users, roles, tiers, pricing, system.",
      items: WIDGETS.find((g) => g.title === "Global Settings")?.items ?? [],
    },
  ];

  const renderOrder = [...pages].reverse(); // because row-reverse

  return (
    <aside
      className="dash-overview__sidebar"
      style={{
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        position: "relative",
        zIndex: 1,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row-reverse",
          gap: 12,
          overflowX: "auto",
          overflowY: "hidden",
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
          paddingBottom: 8,
          minWidth: 0,
        }}
        aria-label="Widget pages (right to left)"
      >
        {renderOrder.map((p) => (
          <WidgetPage key={p.key} title={p.title} subtitle={p.subtitle} items={p.items} />
        ))}
      </div>

      <div
        className="ui-card"
        style={{
          padding: "8px 10px",
          fontSize: 12,
          fontWeight: 800,
          color: "var(--muted)",
          background: "rgba(2,6,23,.02)",
        }}
      >
        Tip: Hold <b>Shift</b> and use mouse wheel to page horizontally.
      </div>

      <style>{`
        aside ::-webkit-scrollbar { height: 8px; }
        aside ::-webkit-scrollbar-thumb { background: rgba(15,23,42,.15); border-radius: 999px; }
        aside ::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </aside>
  );
}

export default function Dashboard() {
  const tile = (title: string, desc: string, href: string, icon?: string) => (
    <Link
      href={href}
      className="ui-card"
      style={{
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        padding: "12px 12px", // ✅ tighter than before
        textDecoration: "none",
        color: "inherit",
        minWidth: 0,
        position: "relative",
        zIndex: 2, // ✅ protect from overlap
      }}
    >
      <span
        aria-hidden
        style={{
          width: 30,
          height: 30,
          borderRadius: 12,
          display: "grid",
          placeItems: "center",
          background: "rgba(15, 23, 42, 0.06)",
          flex: "0 0 auto",
          fontSize: 14,
        }}
      >
        {icon ?? "↗"}
      </span>

      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontWeight: 950,
            color: "var(--foreground)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {title}
        </div>

        <div
          style={{
            color: "var(--muted)",
            fontSize: 12,
            marginTop: 4,
            lineHeight: 1.25,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {desc}
        </div>

        <div style={{ marginTop: 6, color: "#2563eb", fontWeight: 950, fontSize: 12 }}>Open →</div>
      </div>
    </Link>
  );

  return (
    <div
      className="dash-overview"
      style={{
        // ✅ removed height: 100vh and overflow hidden (main cause of clipping/scroll)
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) 360px",
        gap: 14,
        alignItems: "start",
        minWidth: 0,
        position: "relative",
        zIndex: 1,
      }}
    >
      {/* LEFT */}
      <section
        className="dash-overview__main"
        style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 10, position: "relative", zIndex: 2 }}
      >
        <div style={{ minWidth: 0 }}>
          <h2 style={{ margin: 0 }}>Dashboard</h2>
          <p style={{ marginTop: 6, color: "var(--muted)", fontSize: 13 }}>
            Quick access to your workflow, user pages, and global settings.
          </p>
        </div>

        {/* ✅ Compact grid (less gap, no forced scroll) */}
        <div
          className="dash-widgets"
          style={{
            display: "grid",
            gap: 10,
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          }}
        >
          {tile("Article Manager", "Paste & chunk long articles, recall later.", "/admin/workflow/article", "📝")}
          {tile("Media Manager", "Manage images and media assets.", "/admin/workflow/media", "🖼️")}
          {tile("Hashtag Manager", "Generate and manage hashtags.", "/admin/workflow/hashtags", "#️⃣")}
          {tile("Link Manager", "Manage links and references.", "/admin/workflow/links", "🔗")}
          {tile("Timing Manager", "Calendar + scheduling rules + queue.", "/admin/workflow/timing", "🗓️")}
          {tile("Publishing Manager", "Finalize and publish content.", "/admin/workflow/publishing", "🚀")}
          {tile("Global Settings", "Users, roles, tiers, pricing, system.", "/admin/settings/users", "⚙️")}
        </div>
      </section>

      {/* RIGHT */}
      <RightWidgetsPager />

      <style>{`
        @media (max-width: 1100px) {
          .dash-overview {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
