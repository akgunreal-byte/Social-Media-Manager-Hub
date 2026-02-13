"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { SITE_ROUTES, routesByGroup, type SiteGroup } from '@/generated/sitemap.generated';

export default function Linker({
  groups = ["Workspace", "Workflow", "Global Settings", "Users", "Admin"],
  showDynamic = false,
}: {
  groups?: SiteGroup[];
  showDynamic?: boolean;
}) {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const all = groups.flatMap((g) => routesByGroup(g));
    const filtered = all.filter((r) => (showDynamic ? true : !r.dynamic));
    const query = q.trim().toLowerCase();
    if (!query) return filtered;

    return filtered.filter((r) => {
      return (
        r.label.toLowerCase().includes(query) ||
        r.href.toLowerCase().includes(query) ||
        r.group.toLowerCase().includes(query)
      );
    });
  }, [groups, q, showDynamic]);

  return (
    <div className="ui-card" style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ fontWeight: 950, color: "var(--foreground)" }}>Links</div>
        <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 900 }}>
          {rows.length} items
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search routes…"
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 12,
            border: "1px solid var(--border)",
            background: "var(--surface)",
            color: "var(--foreground)",
            outline: "none",
            fontSize: 13,
            fontWeight: 800,
          }}
        />
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
        {rows.map((r) => (
          <Link
            key={r.href}
            href={r.href}
            className="ui-card"
            style={{
              padding: "10px 12px",
              textDecoration: "none",
              border: "1px solid var(--border)",
              background: "var(--surface)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              borderRadius: 14,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 950, color: "var(--foreground)", fontSize: 13 }}>
                {r.label}
              </div>
              <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 3 }}>
                {r.href} • {r.group}
              </div>
            </div>
            <div style={{ fontWeight: 950, color: "var(--muted)", fontSize: 12, whiteSpace: "nowrap" }}>
              Open →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
