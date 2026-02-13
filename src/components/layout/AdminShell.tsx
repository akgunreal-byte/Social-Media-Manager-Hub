"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthContext } from '@/contexts/AuthContext';

import ThemeToggle from '@/components/ThemeToggle';
import AccessibleMenu from '@/components/layers/accessible/AccessibleMenu';
import { APP_MENU, type AppMenuItem, type MenuGate } from '@/config/appMenu';

type NavItem = { href: string; label: string; badge?: string };

type MenuMode = "app" | "admin";

type GroupKey =
  | "Workflow"
  | "Workspace"
  | "Global Settings"
  | "Users"
  | "Authentication";

type NavSectionKey =
  | "dashboard"
  | "workflow"
  | "workspace"
  | "global"
  | "users"
  | "auth";

type NavConfig = Record<NavSectionKey, readonly NavItem[]>;

const SUPERADMIN_EMAIL = "akgnmutlu@gmail.com";

// ✅ Working Sheet target
const WORKING_SHEET_HREF =
  "/admin/workspace/workspace/ws_eFlk6KDzkvLTD3ULZeND_default";

const NAV: NavConfig = {
  dashboard: [
    { href: "/admin/dashboard", label: "Overview" },
    { href: "/admin/start-working", label: "Start Working", badge: "NEW" },
  ],

  // ✅ Workspace FIRST + includes Workspace Home + Activity + Widgets + Bundles
  workspace: [
    { href: "/admin/workspace/home", label: "Workspace Home", badge: "NEW" },
    { href: "/admin/workspace", label: "Workspaces" },

    // ✅ NEW: Working Sheet (fixed deep link)
    { href: WORKING_SHEET_HREF, label: "Working Sheet", badge: "NEW" },

    { href: "/admin/workspace/teams", label: "Teams" },
    { href: "/admin/workspace/invites", label: "Invitations" },

    // These are outside /admin/workspace but still part of "Workspace"
    { href: "/admin/activity", label: "Activity Map", badge: "NEW" },
    { href: "/addons?tab=widgets", label: "Widgets" },
    { href: "/addons?tab=bundles", label: "Bundles" },

    // ✅ Superadmin Control Room (menu editor) — visibility filtered below
    { href: "/admin/superadmin/menu", label: "Control Room", badge: "ADMIN" },

    // ✅ Menu page (temporary on click)
    { href: "/admin/menu", label: "Menu", badge: "NEW" },
  ],

  workflow: [
    { href: "/admin/workflow/article", label: "Article Manager" },
    { href: "/admin/workflow/media", label: "Media Manager" },
    { href: "/admin/workflow/hashtags", label: "Hashtag Manager" },
    { href: "/admin/workflow/links", label: "Link Manager" },
    { href: "/admin/workflow/timing", label: "Calendar" },
    { href: "/admin/workflow/publishing", label: "Publishing Manager" },
    { href: "/admin/workflow/bulk-publishing", label: "Bulk Publishing" },
  ],

  global: [
    { href: "/admin/settings/system", label: "System Settings" },
    { href: "/admin/settings/users", label: "Users" },
    { href: "/admin/settings/roles", label: "Roles" },
    { href: "/admin/settings/tiers", label: "Tiers" },
    { href: "/admin/settings/pricing", label: "Pricing" },
    { href: "/admin/settings/addons", label: "Add-ons" },
  ],

  users: [
    { href: "/admin/preferences/profile", label: "Profile" },
    { href: "/admin/preferences/notifications", label: "Notifications" },
  ],

  auth: [{ href: "/login", label: "Login" }],
} as const;

const ROUND_FONT =
  'ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

// ✅ Start Working styling
const START_WORKING_HREF = "/admin/start-working";
// "navy green" (deep teal/navy-green)
const NAVY_GREEN = "#0B3D2E";
const NAVY_GREEN_SOFT = "rgba(11,61,46,0.22)";
const NAVY_GREEN_BORDER = "rgba(11,61,46,0.55)";

function isActivePath(pathname: string | null, href: string) {
  if (!pathname) return false;

  // querystring-safe match (so /addons?tab=widgets highlights correctly)
  const p = pathname.split("?")[0];
  const h = href.split("?")[0];

  return p === h || p.startsWith(h + "/");
}

function groupForPath(pathname: string | null): GroupKey | null {
  if (!pathname) return null;

  if (pathname.startsWith("/admin/workspace")) return "Workspace";
  if (pathname.startsWith("/admin/activity")) return "Workspace";
  if (pathname.startsWith("/addons")) return "Workspace";
  if (pathname.startsWith("/admin/menu")) return "Workspace";

  // ✅ keep Control Room inside Workspace group (dropdown opens)
  if (pathname.startsWith("/admin/superadmin")) return "Workspace";

  if (pathname.startsWith("/admin/workflow")) return "Workflow";
  if (pathname.startsWith("/admin/settings")) return "Global Settings";
  if (pathname.startsWith("/admin/preferences")) return "Users";
  if (pathname.startsWith("/login")) return "Authentication";

  return null;
}

function safeReturnTo(pathname: string | null) {
  // ensures internal-only route; fallback if somehow empty
  const p = pathname?.trim();
  if (!p) return "/admin/dashboard";
  if (!p.startsWith("/")) return "/admin/dashboard";
  if (p.startsWith("//")) return "/admin/dashboard";
  return p;
}

function gateLabel(g: MenuGate | undefined) {
  if (!g || g === "free") return null;
  return g === "paid" ? "PRO" : "ADMIN";
}

function canAccessGate(
  gate: MenuGate | undefined,
  caps: { canUsePaid: boolean; canUseAdmin: boolean }
) {
  const g = gate ?? "free";
  if (g === "free") return true;
  if (g === "paid") return caps.canUsePaid || caps.canUseAdmin;
  return caps.canUseAdmin;
}

function SidebarDropdown({
  title,
  items,
  open,
  onToggle,
  pathname,
  onAdd,
}: {
  title: GroupKey;
  items: readonly NavItem[];
  open: boolean;
  onToggle: () => void;
  pathname: string | null;
  onAdd?: () => void;
}) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "8px 10px",
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.15)",
            background: open ? "rgba(14,97,203,0.28)" : "rgba(255,255,255,0.08)",
            color: "rgba(255,255,255,0.98)",
            fontWeight: 800,
            cursor: "pointer",
            userSelect: "none",
            fontFamily: ROUND_FONT,
            minWidth: 0,
          }}
        >
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
          <span style={{ opacity: 0.75 }}>{open ? "▾" : "▸"}</span>
        </button>

        {onAdd ? (
          <button
            type="button"
            onClick={onAdd}
            title={`Add under ${title}`}
            aria-label={`Add under ${title}`}
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.20)",
              background: "rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.98)",
              fontWeight: 950,
              cursor: "pointer",
              userSelect: "none",
              fontFamily: ROUND_FONT,
              display: "grid",
              placeItems: "center",
              flex: "0 0 auto",
            }}
          >
            +
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          style={{
            marginTop: 6,
            paddingLeft: 8,
            borderLeft: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {items.map((it) => {
            const active = isActivePath(pathname, it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                prefetch
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: active ? "rgba(14,97,203,0.32)" : "rgba(255,255,255,0.05)",
                  color: active ? "#fff" : "rgba(255,255,255,0.90)",
                  fontWeight: 800,
                  fontFamily: ROUND_FONT,
                  marginBottom: 4,
                  textDecoration: "none",
                }}
              >
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {it.label}
                </span>

                {it.badge ? (
                  <span
                    style={{
                      fontSize: 11,
                      padding: "2px 8px",
                      borderRadius: 999,
                      background: "rgba(16,185,129,0.16)",
                      border: "1px solid rgba(16,185,129,0.25)",
                      color: "#d1fae5",
                      fontWeight: 800,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {it.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function MenuTabs({
  mode,
  setMode,
  showAdminTab,
}: {
  mode: MenuMode;
  setMode: (m: MenuMode) => void;
  showAdminTab: boolean;
}) {
  const tabStyle = (active: boolean) => ({
    flex: 1,
    padding: "8px 10px",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.15)",
    background: active ? "rgba(14,97,203,0.30)" : "rgba(255,255,255,0.08)",
    color: "rgba(255,255,255,0.98)",
    fontWeight: 900,
    fontFamily: ROUND_FONT,
    cursor: "pointer" as const,
    userSelect: "none" as const,
    textAlign: "center" as const,
    fontSize: 12,
    letterSpacing: 0.2,
  });

  return (
    <div style={{ display: "flex", gap: 8, padding: "6px 8px 10px" }}>
      <button type="button" onClick={() => setMode("app")} style={tabStyle(mode === "app")}>
        App
      </button>
      {showAdminTab ? (
        <button
          type="button"
          onClick={() => setMode("admin")}
          style={tabStyle(mode === "admin")}
        >
          Admin
        </button>
      ) : null}
    </div>
  );
}

function AppMenuLink({
  item,
  pathname,
  locked,
  lockedLabel,
  onLockedClick,
}: {
  item: AppMenuItem;
  pathname: string | null;
  locked: boolean;
  lockedLabel: string | null;
  onLockedClick: () => void;
}) {
  const active = isActivePath(pathname, item.href);
  const isStartWorking = item.href === START_WORKING_HREF;

  const baseStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: isStartWorking ? "flex-start" : "space-between",
    gap: 10,
    padding: "8px 10px",
    borderRadius: 10,
    border: `1px solid ${
      isStartWorking ? NAVY_GREEN_BORDER : "rgba(255,255,255,0.12)"
    }`,
    background: isStartWorking
      ? active
        ? NAVY_GREEN
        : NAVY_GREEN_SOFT
      : active
      ? "rgba(14,97,203,0.32)"
      : "rgba(255,255,255,0.05)",
    color: isStartWorking
      ? "#ffffff"
      : active
      ? "#fff"
      : "rgba(255,255,255,0.90)",
    fontWeight: 800,
    fontFamily: ROUND_FONT,
    marginBottom: 4,
    textDecoration: "none",
    opacity: locked ? 0.6 : 1,
  };

  const badge = item.badge ?? lockedLabel ?? undefined;

  if (locked) {
    return (
      <button
        type="button"
        onClick={onLockedClick}
        style={{
          ...baseStyle,
          width: "100%",
          cursor: "pointer",
          background: isStartWorking
            ? active
              ? NAVY_GREEN
              : NAVY_GREEN_SOFT
            : active
            ? "rgba(14,97,203,0.32)"
            : "rgba(255,255,255,0.08)",
        }}
        aria-label={`${item.label} (locked)`}
        title="Upgrade to unlock"
      >
        {isStartWorking ? (
          <span aria-hidden style={{ fontSize: 14, lineHeight: 1 }}>
            ▶
          </span>
        ) : (
          <span aria-hidden style={{ fontSize: 14, lineHeight: 1, opacity: 0.90 }}>
            🔒
          </span>
        )}

        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            textAlign: "left",
            flex: "1 1 auto",
          }}
        >
          {item.label}
        </span>

        {badge ? (
          <span
            style={{
              marginLeft: "auto",
              fontSize: 11,
              padding: "2px 8px",
              borderRadius: 999,
              background: "rgba(245,240,221,0.10)",
              border: "1px solid rgba(245,240,221,0.18)",
              color: "rgba(245,240,221,0.95)",
              fontWeight: 900,
              whiteSpace: "nowrap",
            }}
          >
            {badge}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <Link key={item.href} href={item.href} prefetch style={baseStyle}>
      {isStartWorking ? (
        <span aria-hidden style={{ fontSize: 14, lineHeight: 1 }}>
          ▶
        </span>
      ) : null}

      <span
        style={{
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {item.label}
      </span>

      {badge ? (
        <span
          style={{
            marginLeft: "auto",
            fontSize: 11,
            padding: "2px 8px",
            borderRadius: 999,
            background: "rgba(16,185,129,0.16)",
            border: "1px solid rgba(16,185,129,0.25)",
            color: "#d1fae5",
            fontWeight: 800,
            whiteSpace: "nowrap",
          }}
        >
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuthContext();

  const [checkedAuth, setCheckedAuth] = useState(false);

  useEffect(() => {
    if (!loading) setCheckedAuth(true);
  }, [loading]);

  useEffect(() => {
    if (checkedAuth && !user) router.replace("/login");
  }, [checkedAuth, user, router]);

  // ✅ Superadmin (email locked)
  const isSuperadmin =
    (user?.email || "").toLowerCase() === SUPERADMIN_EMAIL.toLowerCase();

  // ✅ Entitlements (best-effort: supports several possible shapes)
  const tierId =
    (user as any)?.billing?.tierId ??
    (user as any)?.tierId ??
    (user as any)?.plan ??
    (user as any)?.tier ??
    "free";

  const isPaidUser = String(tierId).toLowerCase() !== "free";

  const isPlatformAdmin =
    isSuperadmin ||
    String((user as any)?.role ?? "").toLowerCase() === "admin" ||
    String((user as any)?.appRole ?? "").toLowerCase() === "admin";

  const isTeamAdmin =
    String((user as any)?.teamRole ?? "").toLowerCase() === "admin" ||
    String((user as any)?.roleInTeam ?? "").toLowerCase() === "admin" ||
    (user as any)?.isTeamAdmin === true;

  // ✅ Legacy Admin menu (Menu #3) visibility
  // - Admins + paid/pro users + team admins can see it
  const canSeeAdminMenu = isPlatformAdmin || isPaidUser || isTeamAdmin;

  // ✅ Capabilities for Menu #2 gating
  const caps = useMemo(
    () => ({
      canUsePaid: isPaidUser || isTeamAdmin || isPlatformAdmin,
      canUseAdmin: isPlatformAdmin || isTeamAdmin,
    }),
    [isPaidUser, isTeamAdmin, isPlatformAdmin]
  );

  // ✅ Menu mode (App vs Admin), persisted
  const [menuMode, setMenuMode] = useState<MenuMode>("app");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("anm.menuMode") as MenuMode | null;
      if (saved === "admin" && !canSeeAdminMenu) {
        setMenuMode("app");
        localStorage.setItem("anm.menuMode", "app");
        return;
      }
      if (saved === "app" || saved === "admin") {
        setMenuMode(saved);
        return;
      }
    } catch {}

    // default: if they can see legacy admin menu, keep them on App by default
    setMenuMode("app");
  }, [canSeeAdminMenu]);

  const setMode = (m: MenuMode) => {
    const next = m === "admin" && !canSeeAdminMenu ? "app" : m;
    setMenuMode(next);
    try {
      localStorage.setItem("anm.menuMode", next);
    } catch {}
  };

  // ✅ Filter workspace items: only superadmin can see Control Room
  const workspaceItems = useMemo(() => {
    return NAV.workspace.filter((it) => {
      if (it.href.startsWith("/admin/superadmin")) return isSuperadmin;
      return true;
    });
  }, [isSuperadmin]);

  // ✅ Workspace open by default (new user flow)
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({
    Workflow: false,
    Workspace: true,
    "Global Settings": false,
    Users: false,
    Authentication: false,
  });

  const toggleGroup = (key: GroupKey) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    if (menuMode !== "admin") return;
    const g = groupForPath(pathname);
    if (!g) return;
    setOpenGroups((prev) => ({ ...prev, [g]: true }));
  }, [pathname, menuMode]);

  const activeLabel = useMemo(() => {
    const appItems: NavItem[] = APP_MENU.flatMap((s) =>
      s.items.map((i) => ({ href: i.href, label: i.label, badge: i.badge }))
    );

    const legacy: NavItem[] = [
      ...NAV.dashboard,
      ...workspaceItems,
      ...NAV.workflow,
      ...NAV.global,
      ...NAV.users,
      ...NAV.auth,
    ];

    const all: NavItem[] = [...appItems, ...legacy];
    for (const it of all) {
      if (isActivePath(pathname, it.href)) return it.label;
    }
    return "Admin";
  }, [pathname, workspaceItems]);

  const menuHref = useMemo(() => {
    const returnTo = safeReturnTo(pathname);
    return `/admin/menu?from=menu&returnTo=${encodeURIComponent(returnTo)}`;
  }, [pathname]);

  if (!checkedAuth) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#1a3d5c",
          display: "grid",
          placeItems: "center",
          color: "#f5f0dd",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 8 }}>
            Loading Admin Console…
          </div>
          <div style={{ fontSize: 14, opacity: 0.75 }}>Authenticating user</div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div
      className="admin-shell"
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--background)",
      }}
    >
      {/* Sidebar */}
      <aside
        className="admin-sidebar"
        style={{
          width: 272,
          padding: "14px 12px",
          background: "#1a3d5c",
          color: "#f5f0dd",
          borderRight: "1px solid rgba(255,255,255,0.08)",
          position: "sticky",
          top: 0,
          height: "100vh",
          // ✅ IMPORTANT: don't clip items (this was hiding new links)
          overflowY: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 8px 10px",
            marginBottom: 8,
          }}
        >
          <div
            className="glow-minute"
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: "linear-gradient(135deg,#0e61cb,#ddd5f4)",
            }}
          />
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 900,
                letterSpacing: 0.2,
                fontFamily: ROUND_FONT,
              }}
            >
              ANM Labs
            </div>
            <div style={{ fontSize: 12, opacity: 0.75, lineHeight: 1.2 }}>
              Admin Console
            </div>
          </div>
        </div>

        {/* ✅ Menu mode tabs (Menu #2 vs Menu #3) */}
        <MenuTabs mode={menuMode} setMode={setMode} showAdminTab={canSeeAdminMenu} />

        {menuMode === "app" ? (
          <div style={{ padding: "0 8px 6px" }}>
            {APP_MENU.map((section) => (
              <div key={section.title} style={{ marginBottom: 10 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 900,
                    letterSpacing: 0.5,
                    textTransform: "uppercase",
                    color: "rgba(245,240,221,0.65)",
                    padding: "10px 0 6px",
                  }}
                >
                  {section.title}
                </div>

                {section.items.map((item) => {
                  const locked = !canAccessGate(item.gate, caps);
                  const lockedLabel = locked ? gateLabel(item.gate) : null;
                  const onLockedClick = () => {
                    const feature = encodeURIComponent(item.label);
                    router.push(`/admin/pricing?from=locked&feature=${feature}`);
                  };

                  return (
                    <AppMenuLink
                      key={item.href + item.label}
                      item={item}
                      pathname={pathname}
                      locked={locked}
                      lockedLabel={lockedLabel}
                      onLockedClick={onLockedClick}
                    />
                  );
                })}
              </div>
            ))}

            <div
              style={{
                padding: "10px 0",
                marginTop: 8,
                opacity: 0.65,
                fontSize: 12,
                lineHeight: 1.2,
              }}
            >
              v0.2 · App Menu · AI enabled
            </div>
          </div>
        ) : (
          <>

        <div
          style={{
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 0.5,
            textTransform: "uppercase",
            color: "rgba(245,240,221,0.65)",
            padding: "10px 8px 6px",
          }}
        >
          Dashboard
        </div>

        {NAV.dashboard.map((it) => {
          const active = isActivePath(pathname, it.href);
          const isStartWorking = it.href === START_WORKING_HREF;

          return (
            <Link
              key={it.href}
              href={it.href}
              prefetch
              style={{
                display: "flex",
                alignItems: "center",

                // ✅ Start Working: left oriented
                justifyContent: isStartWorking ? "flex-start" : "space-between",
                gap: 10,

                padding: "8px 10px",
                borderRadius: 10,

                // ✅ Start Working: navy-green border
                border: `1px solid ${
                  isStartWorking ? NAVY_GREEN_BORDER : "rgba(255,255,255,0.12)"
                }`,

                // ✅ Start Working: navy-green background
                background: isStartWorking
                  ? active
                    ? NAVY_GREEN
                    : NAVY_GREEN_SOFT
                  : active
                  ? "rgba(14,97,203,0.32)"
                  : "rgba(255,255,255,0.05)",

                // ✅ Start Working: white text for contrast
                color: isStartWorking
                  ? "#ffffff"
                  : active
                  ? "#fff"
                  : "rgba(255,255,255,0.90)",

                fontWeight: 800,
                fontFamily: ROUND_FONT,
                marginBottom: 4,
                textDecoration: "none",
              }}
            >
              {isStartWorking ? (
                <span aria-hidden style={{ fontSize: 14, lineHeight: 1 }}>
                  ▶
                </span>
              ) : null}

              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {it.label}
              </span>

              {it.badge ? (
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: 11,
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: "rgba(16,185,129,0.16)",
                    border: "1px solid rgba(16,185,129,0.25)",
                    color: "#d1fae5",
                    fontWeight: 800,
                    whiteSpace: "nowrap",
                  }}
                >
                  {it.badge}
                </span>
              ) : null}
            </Link>
          );
        })}

        {/* ✅ Workspace FIRST */}
        <SidebarDropdown
          title="Workspace"
          items={workspaceItems}
          pathname={pathname}
          open={openGroups.Workspace}
          onToggle={() => toggleGroup("Workspace")}
          onAdd={isSuperadmin ? () => router.push("/admin/superadmin/menu") : undefined}
        />

        {/* ✅ Workflow BELOW workspace */}
        <SidebarDropdown
          title="Workflow"
          items={NAV.workflow}
          pathname={pathname}
          open={openGroups.Workflow}
          onToggle={() => toggleGroup("Workflow")}
        />

        <SidebarDropdown
          title="Global Settings"
          items={NAV.global}
          pathname={pathname}
          open={openGroups["Global Settings"]}
          onToggle={() => toggleGroup("Global Settings")}
        />
        <SidebarDropdown
          title="Users"
          items={NAV.users}
          pathname={pathname}
          open={openGroups.Users}
          onToggle={() => toggleGroup("Users")}
        />
        <SidebarDropdown
          title="Authentication"
          items={NAV.auth}
          pathname={pathname}
          open={openGroups.Authentication}
          onToggle={() => toggleGroup("Authentication")}
        />

        <div
          style={{
            padding: "10px 8px",
            marginTop: 8,
            opacity: 0.65,
            fontSize: 12,
            lineHeight: 1.2,
          }}
        >
          v0.2 · Calendar inside Timing · AI enabled
        </div>

          </>
        )}
      </aside>

      {/* Main */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* Topbar */}
        <header
          className="admin-topbar"
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
            background: "var(--surface)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          {/* Left: active label */}
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 900,
                color: "var(--foreground)",
              }}
            >
              {activeLabel}
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--foreground)",
                opacity: 0.75,
                marginTop: 2,
              }}
            >
              Dashboard → {activeLabel}
            </div>
          </div>

          {/* Right: Menu button BEFORE Overview (ThemeToggle etc) */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* ✅ Menu button TOP RIGHT (opens temporary page for 1 minute) */}
            <Link
              href={menuHref}
              className="ui-card"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 10px",
                borderRadius: 12,
                textDecoration: "none",
                fontSize: 12,
                fontWeight: 950,
                fontFamily: ROUND_FONT,
                color: "var(--foreground)",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                boxShadow: "var(--shadow)",
                userSelect: "none",
                whiteSpace: "nowrap",
              }}
              aria-label="Open menu"
              title="Menu (Project Structure)"
            >
              <span aria-hidden style={{ fontSize: 14, lineHeight: 1 }}>
                ☰
              </span>
              Menu
            </Link>

            <ThemeToggle />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                border: "1px solid var(--border)",
                borderRadius: 12,
                padding: "10px 12px",
                minWidth: 240,
                color: "var(--foreground)",
                background: "var(--surface)",
                opacity: 0.9,
              }}
            >
              <span style={{ fontSize: 12, opacity: 0.7 }}>⌕</span>
              <span style={{ fontSize: 12, opacity: 0.75 }}>Search</span>
            </div>

            <AccessibleMenu
              userLabel={user?.email ?? "User"}
              subtitle="Signed in"
              items={[
                {
                  type: "link",
                  label: "Profile",
                  href: "/admin/preferences/profile",
                },
                {
                  type: "link",
                  label: "Notifications",
                  href: "/admin/preferences/notifications",
                },
                { type: "divider" },
                {
                  type: "button",
                  label: "Log out",
                  onSelect: async () => {
                    await logout();
                    router.replace("/login");
                  },
                },
              ]}
            />
          </div>
        </header>

        {/* Content */}
        <div style={{ padding: 18, minWidth: 0 }}>
          <div
            className="ui-card"
            style={{
              padding: 18,
              minHeight: "calc(100vh - 90px)",
              background: "var(--surface)",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow)",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
