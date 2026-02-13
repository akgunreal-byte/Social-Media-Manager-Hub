// src/config/billingCatalog.ts

export type TierId = "free" | "standard" | "premium" | "team";

export type Tier = {
  id: TierId;
  label: string;
  tagline: string;
  priceMonthly?: number; // optional if you want to display real prices later
  badge?: string;
  ctaLabel: string;
  ctaHref: string; // can be your Stripe checkout route later
  highlights: string[]; // short bullets used on Pricing
};

export type FeatureRow = {
  id: string;
  label: string;
  description?: string;
  availability: Partial<Record<TierId, boolean | "limited">>;
};

export type FeatureGroup = {
  id: string;
  title: string;
  subtitle?: string;
  items: FeatureRow[];
};

export const TIERS: Tier[] = [
  {
    id: "free",
    label: "Free",
    tagline: "Get started and explore the platform.",
    badge: "Starter",
    ctaLabel: "Start Free",
    ctaHref: "/admin/workspace", // or /admin/dashboard
    highlights: [
      "Personal workspace",
      "Basic workflow pages",
      "Limited AI usage",
      "View Widgets & Bundles",
    ],
  },
  {
    id: "standard",
    label: "Standard",
    tagline: "For creators posting consistently.",
    priceMonthly: 19,
    badge: "Popular",
    ctaLabel: "Upgrade to Standard",
    ctaHref: "/admin/pricing", // later: your Stripe checkout link
    highlights: [
      "Higher AI limits",
      "More workflow capacity",
      "More widgets included",
      "Better publishing flow",
    ],
  },
  {
    id: "premium",
    label: "Premium",
    tagline: "Power users who want maximum capability.",
    priceMonthly: 39,
    badge: "Best Value",
    ctaLabel: "Upgrade to Premium",
    ctaHref: "/admin/pricing", // later: your Stripe checkout link
    highlights: [
      "Very high / unlimited AI",
      "Full widget access (or biggest bundle)",
      "Priority features",
      "Advanced workspace use",
    ],
  },
  {
    id: "team",
    label: "Team",
    tagline: "Collaborate in shared workspaces (coming next).",
    priceMonthly: 79,
    badge: "Coming Soon",
    ctaLabel: "See Team Roadmap",
    ctaHref: "/admin/features#team",
    highlights: [
      "Team workspaces",
      "Invites + roles",
      "Up to ~25 members target",
      "Add-ons included positioning",
    ],
  },
];

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: "core",
    title: "Core Platform",
    subtitle: "Navigation, UI system, and a consistent workspace experience.",
    items: [
      {
        id: "admin_shell",
        label: "Admin dashboard shell (sidebar + header)",
        description: "Consistent layout for all admin pages.",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "theme_toggle",
        label: "Light/Dark mode toggle",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "docs_links",
        label: "Docs / README quick access",
        availability: { free: true, standard: true, premium: true, team: true },
      },
    ],
  },
  {
    id: "auth",
    title: "Accounts & Security",
    subtitle: "Firebase Auth + Firestore profile & roles.",
    items: [
      {
        id: "firebase_auth",
        label: "Login (Email/Password + Google)",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "roles",
        label: "Role support (user / admin)",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "data_isolation",
        label: "User-only + team-participant data isolation",
        description: "Users can only see their own data, plus teams they belong to.",
        availability: { free: true, standard: true, premium: true, team: true },
      },
    ],
  },
  {
    id: "workspaces",
    title: "Workspaces",
    subtitle: "Personal + team workspace foundations.",
    items: [
      {
        id: "personal_ws",
        label: "Personal workspace creation",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "team_ws",
        label: "Team workspaces",
        availability: { free: "limited", standard: true, premium: true, team: true },
      },
      {
        id: "roles_ws",
        label: "Workspace roles (owner/admin/member)",
        availability: { free: "limited", standard: true, premium: true, team: true },
      },
    ],
  },
  {
    id: "ai",
    title: "AI Tools (OpenAI)",
    subtitle: "Summarization + hashtag generation with tier-based limits.",
    items: [
      {
        id: "summary",
        label: "AI Summarization",
        availability: { free: "limited", standard: true, premium: true, team: true },
      },
      {
        id: "hashtags",
        label: "AI Hashtag Generation",
        availability: { free: "limited", standard: true, premium: true, team: true },
      },
      {
        id: "history",
        label: "Saved output library (Firestore)",
        availability: { free: true, standard: true, premium: true, team: true },
      },
    ],
  },
  {
    id: "marketplace",
    title: "Widgets & Bundles Marketplace",
    subtitle: "Catalog + bundles designed to connect to Stripe add-ons.",
    items: [
      {
        id: "widgets_catalog",
        label: "Public widgets catalog",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "bundles",
        label: "Bundles (packs of widgets)",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "enabled_widgets",
        label: "Enabled widgets per user / team",
        availability: { free: "limited", standard: true, premium: true, team: true },
      },
    ],
  },
  {
    id: "billing",
    title: "Billing & Monetization",
    subtitle: "Stripe checkout + upgrade flows.",
    items: [
      {
        id: "stripe_checkout",
        label: "Stripe Checkout integration (session + success/cancel)",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "upgrade_flows",
        label: "Upgrade flows (Pricing → Checkout)",
        availability: { free: true, standard: true, premium: true, team: true },
      },
      {
        id: "cross_sell",
        label: "Cross-sell add-ons (widgets/bundles) with plans",
        availability: { free: "limited", standard: true, premium: true, team: true },
      },
    ],
  },
  {
    id: "linkedin",
    title: "Social Publishing",
    subtitle: "LinkedIn posting direction (OAuth + backend + extension prototype).",
    items: [
      {
        id: "linkedin_oauth",
        label: "LinkedIn OAuth + backend posting direction",
        availability: { free: "limited", standard: true, premium: true, team: true },
      },
      {
        id: "extension",
        label: "Chrome extension prototype scaffold",
        availability: { free: true, standard: true, premium: true, team: true },
      },
    ],
  },
];
