export const ADMIN_MENU = [
  {
    title: "Dashboard",
    items: [
      { href: "/admin/dashboard", label: "Overview" },
    ],
  },

  {
    title: "Workflow",
    items: [
      { href: "/admin/workflow/article", label: "Article Manager" },
      { href: "/admin/workflow/media", label: "Media Manager" },
      { href: "/admin/workflow/hashtags", label: "Hashtag Manager" },
      { href: "/admin/workflow/links", label: "Link Manager" },
      { href: "/admin/workflow/timing", label: "Calendar" },
      { href: "/admin/workflow/publishing", label: "Publishing Manager" },
    ],
  },

  {
    title: "Workspace",
    items: [
      { href: "/admin/workspace", label: "Workspaces" },
      { href: "/admin/workspace/teams", label: "Teams" },
      { href: "/admin/workspace/invites", label: "Invitations" },
    ],
  },

  {
    title: "Global Settings",
    items: [
      { href: "/admin/settings/system", label: "System Settings" },
      { href: "/admin/settings/users", label: "Users" },
      { href: "/admin/settings/roles", label: "Roles" },
      { href: "/admin/settings/tiers", label: "Tiers" },
      { href: "/admin/settings/pricing", label: "Pricing" },
    ],
  },
];
