export type MenuGate = "free" | "paid" | "admin" | undefined;

export interface AppMenuItem {
  href: string;
  label: string;
  badge?: string;
  gate?: MenuGate;
}

export interface AppMenuSection {
  title: string;
  items: AppMenuItem[];
}

export const APP_MENU: AppMenuSection[] = [
  {
    title: "Main",
    items: [
      { href: "/admin/dashboard", label: "Overview" },
      { href: "/admin/create", label: "Create" },
      { href: "/admin/distribute", label: "Distribute" },
      { href: "/admin/calendar", label: "Calendar" },
      { href: "/admin/analytics", label: "Analytics" },
    ],
  },

  {
    title: "Content",
    items: [
      { href: "/admin/templates", label: "Templates" },
    ],
  },

  {
    title: "Workspace",
    items: [
      { href: "/admin/accounts", label: "Accounts" },
      { href: "/admin/teams", label: "Teams" },
      { href: "/admin/apps", label: "Apps" },
    ],
  },

  {
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "Settings" },
    ],
  },
];
