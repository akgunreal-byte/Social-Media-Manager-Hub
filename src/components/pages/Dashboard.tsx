"use client";

import AppPageTemplate from "@/components/ui/AppPageTemplate";
import SectionCard from "@/components/ui/SectionCard";
import Link from "next/link";
import ThemeSwitcher from "@/components/ThemeSwitcher";

/* =====================================================
   WORKFLOW CONFIG
===================================================== */

const workflow = [
{
  id: "article",
  title: "Article Manager",
  desc: "Create and manage articles inside a workspace.",
  href: "/admin/start/create/workspace/article",
  icon: "📝",
},
  {
    id: "media-manager",
    title: "Media Manager",
    desc: "Manage images and media assets.",
    href: "/admin/workflow/media",
    icon: "🖼️",
  },
  {
    id: "hashtag-manager",
    title: "Hashtag Manager",
    desc: "Generate and manage hashtags.",
    href: "/admin/workflow/hashtags",
    icon: "#️⃣",
  },
  {
    id: "link-manager",
    title: "Link Manager",
    desc: "Manage links and references.",
    href: "/admin/workflow/links",
    icon: "🔗",
  },
  {
    id: "timing-manager",
    title: "Timing Manager",
    desc: "Calendar + scheduling rules + queue.",
    href: "/admin/workflow/timing",
    icon: "🗓️",
  },
  {
    id: "publishing-manager",
    title: "Publishing Manager",
    desc: "Finalize and publish content.",
    href: "/admin/workflow/publishing",
    icon: "🚀",
  },
];

/* =====================================================
   USER PAGES
===================================================== */

const userPages = [
  {
    id: "profile",
    title: "Profile",
    desc: "Your profile & account info.",
    href: "/admin/preferences/profile",
    icon: "👤",
  },
  {
    id: "notifications",
    title: "Notifications",
    desc: "Alerts and preferences.",
    href: "/admin/preferences/notifications",
    icon: "🔔",
  },
];

/* =====================================================
   SETTINGS
===================================================== */

const settings = [
  { id: "users", label: "Users", href: "/admin/settings/users" },
  { id: "roles", label: "Roles & Permissions", href: "/admin/settings/roles" },
  { id: "tiers", label: "Tiers & Limits", href: "/admin/settings/tiers" },
  { id: "pricing", label: "Pricing", href: "/admin/settings/pricing" },
  { id: "system", label: "System Settings", href: "/admin/settings/system" },
];

/* =====================================================
   DASHBOARD PAGE
===================================================== */

export default function Dashboard() {
  return (
    <AppPageTemplate
      title="Overview"
      subtitle="Workspace dashboard and quick access to your workflow, user pages, and global settings."
      crumbs={[
        { label: "Dashboard", href: "/admin/dashboard" },
        { label: "Overview" },
      ]}
      twoColumn
      asideWidth={300}
      aside={
        <SectionCard
          title={
            <div className="section-ellipse">
              <div className="section-ellipse-title">Global Settings</div>
              <div className="section-ellipse-subtitle">
                Users, roles, tiers, pricing, system configuration.
              </div>
            </div>
          }
        >
          <div className="dash-side-list" style={{ marginTop: 10 }}>
            {settings.map((s) => (
              <Link
                key={s.id}
                href={s.href}
                className="ui-side-item"
              >
                <span>{s.label}</span>
                <span className="ui-side-open">→</span>
              </Link>
            ))}
          </div>
        </SectionCard>
      }
    >

      {/* ================= WORKFLOW ================= */}

      <SectionCard
        title={
          <div className="section-ellipse">
            <div className="section-ellipse-title">
              Workflow Management
            </div>
            <div>
              Access your content creation and publishing tools.
            </div>
          </div>
        }
      >
        <div className="dash-widgets" style={{ marginTop: 14 }}>
          {workflow.map((w) => (
            <Link
              key={w.id}
              href={w.href}
              className="ui-card ui-tile"
            >
              <span className="ui-tile-icon">{w.icon}</span>

              <div className="ui-tile-body">
                <div className="ui-tile-title">{w.title}</div>
                <div className="ui-muted ui-tile-desc">{w.desc}</div>
                <div className="ui-tile-link">Explore →</div>
              </div>
            </Link>
          ))}
        </div>
      </SectionCard>

      {/* ================= USERS ================= */}

      <SectionCard
        title={
          <div className="section-ellipse">
            <div className="section-ellipse-title">
              User Management
            </div>
            <div className="section-ellipse-subtitle">
              Manage your profile and notification settings.
            </div>
          </div>
        }
      >
        <div
          className="dash-widgets dash-widgets-small"
          style={{ marginTop: 14 }}
        >
          {userPages.map((u) => (
            <Link
              key={u.id}
              href={u.href}
              className="ui-card ui-tile"
            >
              <span className="ui-tile-icon">{u.icon}</span>

              <div className="ui-tile-body">
                <div className="ui-tile-title">{u.title}</div>
                <div className="ui-muted ui-tile-desc">{u.desc}</div>
                <div className="ui-tile-link">Go →</div>
              </div>
            </Link>
          ))}
        </div>
      </SectionCard>

      {/* ================= APPEARANCE ================= */}

      <SectionCard
        title={
          <div className="section-ellipse">
            <div className="section-ellipse-title">
              Appearance
            </div>
            <div className="section-ellipse-subtitle">
              Choose your default theme. It will be saved automatically.
            </div>
          </div>
        }
      >
        <ThemeSwitcher />
      </SectionCard>

    </AppPageTemplate>
  );
}
