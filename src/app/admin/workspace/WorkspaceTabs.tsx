"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function Tab({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      prefetch
      className="ws-tab"
      aria-current={active ? "page" : undefined}
      style={{
        background: active ? "var(--surface2)" : "transparent",
        borderColor: active ? "var(--border)" : "transparent",
        opacity: active ? 1 : 0.78,
      }}
    >
      <span
        aria-hidden
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: "color-mix(in srgb, var(--primary) 60%, transparent 40%)",
          boxShadow: "0 0 0 4px color-mix(in srgb, var(--primary) 18%, transparent 82%)",
          flex: "0 0 auto",
        }}
      />
      {label}
    </Link>
  );
}

export default function WorkspaceTabs() {
  const pathname = usePathname();

  const tabs = useMemo(
    () => [
      { href: "/admin/workspace", label: "Workspaces" },
      { href: "/admin/workspace/teams", label: "Teams" },
      { href: "/admin/workspace/invites", label: "Invitations" },
    ],
    []
  );

  const isActive = (href: string) => {
    if (href === "/admin/workspace") return pathname === "/admin/workspace";
    return pathname.startsWith(href);
  };

  return (
    <>
      <nav
        aria-label="Workspace sections"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          padding: "12px 18px",
          borderBottom: "1px solid var(--border)",
          background: "var(--surface)",
        }}
      >
        {tabs.map((t) => (
          <Tab key={t.href} href={t.href} label={t.label} active={isActive(t.href)} />
        ))}
      </nav>

      <style>{`
        .ws-tab{
          display:inline-flex;
          align-items:center;
          gap:8px;
          padding:9px 12px;
          border-radius:12px;
          border:1px solid transparent;
          font-weight:900;
          font-size:13px;
          color:var(--foreground);
          text-decoration:none;
          transition:transform 140ms ease, opacity 140ms ease, background 140ms ease, border-color 140ms ease;
        }
        .ws-tab:hover{
          opacity:1;
          transform:translateY(-1px);
          background:color-mix(in srgb, var(--surface2) 40%, transparent 60%);
          border-color:var(--border);
        }
      `}</style>
    </>
  );
}
