// src/config/admin-pages.ts

export type AdminGroupId =
  | "workspace"
  | "workflow"
  | "global"
  | "users"
  | "auth"
  | "pinned";

export type AdminPageId =
  // Pinned
  | "Dashboard"
  | "Overview"
  | "StartWorking"

  // Workspace
  | "WorkspaceHome"
  | "Workspaces"
  | "Teams"
  | "Invitations"
  | "WorkspaceBilling"

  // Workflow
  | "ArticleManager"
  | "MediaManager"
  | "HashtagManager"
  | "LinkManager"
  | "Calendar"
  | "PublishingManager"
  | "BulkPublishing"

  // Global
  | "SystemSettings"
  | "UserAccess"
  | "Roles"
  | "Pricing"
  | "Tiers"
  | "Addons"

  // Users
  | "Profile"
  | "Notifications"

  // Auth
  | "Auth";

export const ADMIN_GROUPS: {
  id: Exclude<AdminGroupId, "pinned">;
  label: string;
  defaultOpen?: boolean;
}[] = [
  { id: "workspace", label: "Workspace", defaultOpen: true },
  { id: "workflow", label: "Workflow", defaultOpen: false },
  { id: "global", label: "Global Settings", defaultOpen: false },
  { id: "users", label: "Users", defaultOpen: false },
  { id: "auth", label: "Authentication", defaultOpen: false },
];

export type AdminPage = {
  id: AdminPageId;
  label: string;
  group: AdminGroupId;
  href: string;
};

export const ADMIN_PAGES: AdminPage[] = [
  // Pinned
  { id: "Dashboard", label: "Dashboard", group: "pinned", href: "/admin/dashboard" },
  { id: "Overview", label: "Overview", group: "pinned", href: "/admin/dashboard" },

  // ✅ Start Working (sidebar button between Overview and Workspace)
  { id: "StartWorking", label: "Start Working", group: "pinned", href: "/admin/start-working" },

  // Workspace (✅ appears BEFORE workflow)
  { id: "WorkspaceHome", label: "Workspace Home", group: "workspace", href: "/admin/workspace/home" },
  { id: "Workspaces", label: "Workspaces", group: "workspace", href: "/admin/workspace" },
  { id: "Teams", label: "Teams", group: "workspace", href: "/admin/workspace/teams" },
  { id: "Invitations", label: "Invitations", group: "workspace", href: "/admin/workspace/invites" },
  { id: "WorkspaceBilling", label: "Billing", group: "workspace", href: "/admin/workspace/billing" },

  // Workflow
  { id: "ArticleManager", label: "Article Manager", group: "workflow", href: "/admin/workflow/article" },
  { id: "MediaManager", label: "Media Manager", group: "workflow", href: "/admin/workflow/media" },
  { id: "HashtagManager", label: "Hashtag Manager", group: "workflow", href: "/admin/workflow/hashtags" },
  { id: "LinkManager", label: "Link Manager", group: "workflow", href: "/admin/workflow/links" },
  { id: "Calendar", label: "Calendar", group: "workflow", href: "/admin/workflow/timing" },
  { id: "PublishingManager", label: "Publishing Manager", group: "workflow", href: "/admin/workflow/publishing" },
  { id: "BulkPublishing", label: "Bulk Publishing", group: "workflow", href: "/admin/workflow/bulk-publishing" },

  // Global
  { id: "SystemSettings", label: "System Settings", group: "global", href: "/admin/settings/system" },
  { id: "UserAccess", label: "Users", group: "global", href: "/admin/settings/users" },
  { id: "Roles", label: "Roles", group: "global", href: "/admin/settings/roles" },
  { id: "Tiers", label: "Tiers", group: "global", href: "/admin/settings/tiers" },
  { id: "Pricing", label: "Pricing", group: "global", href: "/admin/settings/pricing" },
  { id: "Addons", label: "Add-ons", group: "global", href: "/admin/settings/addons" },

  // Users
  { id: "Profile", label: "Profile", group: "users", href: "/admin/preferences/profile" },
  { id: "Notifications", label: "Notifications", group: "users", href: "/admin/preferences/notifications" },

  // Auth (kept as a group placeholder)
  { id: "Auth", label: "Authentication", group: "auth", href: "/login" },
] as const;
