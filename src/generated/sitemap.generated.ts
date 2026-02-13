/* AUTO-GENERATED FILE — DO NOT EDIT (template)
   This file will be overwritten by scripts/generate-sitemap.mjs
*/

export type SiteGroup =
  | "Workspace"
  | "Workflow"
  | "Global Settings"
  | "Users"
  | "Admin"
  | "Public";

export type SiteRoute = {
  href: string;
  label: string;
  group: SiteGroup;
  file: string;
  dynamic: boolean;
};

export const SITE_ROUTES: readonly SiteRoute[] = [
  // ✅ Admin / Overview
  {
    href: "/admin/dashboard",
    label: "Overview",
    group: "Admin",
    file: "app/admin/dashboard/page.tsx",
    dynamic: false,
  },

  // ✅ Menu (Project structure)
  {
    href: "/admin/menu",
    label: "Menu",
    group: "Admin",
    file: "app/admin/menu/page.tsx",
    dynamic: false,
  },

  // ✅ Workspace
  {
    href: "/admin/workspace",
    label: "Workspaces",
    group: "Workspace",
    file: "app/admin/workspace/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workspace/home",
    label: "Workspace Home",
    group: "Workspace",
    file: "app/admin/workspace/home/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workspace/teams",
    label: "Teams",
    group: "Workspace",
    file: "app/admin/workspace/teams/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workspace/invites",
    label: "Invitations",
    group: "Workspace",
    file: "app/admin/workspace/invites/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workspace/template",
    label: "Template",
    group: "Workspace",
    file: "app/admin/workspace/template/page.tsx",
    dynamic: false,
  },

  // ✅ Activity
  {
    href: "/admin/activity",
    label: "Activity Map",
    group: "Workspace",
    file: "app/admin/activity/page.tsx",
    dynamic: false,
  },

  // ✅ Workflow
  {
    href: "/admin/workflow/article",
    label: "Article Manager",
    group: "Workflow",
    file: "app/admin/workflow/article/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workflow/media",
    label: "Media Manager",
    group: "Workflow",
    file: "app/admin/workflow/media/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workflow/hashtags",
    label: "Hashtag Manager",
    group: "Workflow",
    file: "app/admin/workflow/hashtags/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workflow/links",
    label: "Link Manager",
    group: "Workflow",
    file: "app/admin/workflow/links/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workflow/timing",
    label: "Calendar",
    group: "Workflow",
    file: "app/admin/workflow/timing/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/workflow/publishing",
    label: "Publishing Manager",
    group: "Workflow",
    file: "app/admin/workflow/publishing/page.tsx",
    dynamic: false,
  },

  // ✅ Global Settings
  {
    href: "/admin/settings/system",
    label: "System Settings",
    group: "Global Settings",
    file: "app/admin/settings/system/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/settings/users",
    label: "Users",
    group: "Global Settings",
    file: "app/admin/settings/users/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/settings/roles",
    label: "Roles",
    group: "Global Settings",
    file: "app/admin/settings/roles/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/settings/tiers",
    label: "Tiers",
    group: "Global Settings",
    file: "app/admin/settings/tiers/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/settings/pricing",
    label: "Pricing",
    group: "Global Settings",
    file: "app/admin/settings/pricing/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/settings/addons",
    label: "Add-ons",
    group: "Global Settings",
    file: "app/admin/settings/addons/page.tsx",
    dynamic: false,
  },

  // ✅ Users / Preferences
  {
    href: "/admin/preferences/profile",
    label: "Profile",
    group: "Users",
    file: "app/admin/preferences/profile/page.tsx",
    dynamic: false,
  },
  {
    href: "/admin/preferences/notifications",
    label: "Notifications",
    group: "Users",
    file: "app/admin/preferences/notifications/page.tsx",
    dynamic: false,
  },

  // ✅ Add-ons marketplace (outside /admin)
  {
    href: "/addons",
    label: "Add-ons",
    group: "Public",
    file: "app/addons/page.tsx",
    dynamic: false,
  },

  // ✅ Auth
  {
    href: "/login",
    label: "Login",
    group: "Public",
    file: "app/login/page.tsx",
    dynamic: false,
  },
] as const;

export function routesByGroup(group: SiteGroup) {
  return SITE_ROUTES.filter((r) => r.group === group);
}

export function findRoute(href: string) {
  const clean = href.split("?")[0];
  return SITE_ROUTES.find((r) => r.href === clean) ?? null;
}

/** Utility: groups present in the current sitemap */
export function availableGroups(): SiteGroup[] {
  const set = new Set<SiteGroup>();
  for (const r of SITE_ROUTES) set.add(r.group);
  return Array.from(set);
}
