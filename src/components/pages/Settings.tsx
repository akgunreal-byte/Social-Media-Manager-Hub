"use client";

import React from "react";
import Link from "next/link";

import AppPageTemplate from "@/components/ui/AppPageTemplate";
import SectionCard from "@/components/ui/SectionCard";
import ThemeSwitcher from "@/components/ThemeSwitcher";

const ROUTES = {
  users: "/admin/settings/users",
  roles: "/admin/settings/roles",
  tiers: "/admin/settings/tiers",
  addons: "/admin/settings/addons",
  pricing: "/admin/settings/pricing",
  profile: "/admin/preferences/profile",
  notifications: "/admin/preferences/notifications",
};

export default function SystemSettings() {
  return (
    <AppPageTemplate
      title="System Settings"
      subtitle="Manage integrations and platform-wide preferences."
      iconRight="⚙️"
      badges={[
        { label: "Secure", icon: "🔒" },
        { label: "Modular", icon: "🧩" },
        { label: "Central", icon: "📌" },
      ]}
      rightAction={
        <Link className="ui-btn ui-link" href={ROUTES.profile}>
          Profile 👤
        </Link>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>

        {/* ───────── GRID ───────── */}
        <div className="ui-grid">

          <SectionCard title="Integrations" iconRight="🧩">
            <div className="ui-muted" style={{ fontSize: 13 }}>
              Connect third-party apps as they become available.
            </div>

            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
              <li>Calendar & reminders</li>
              <li>Publishing channels</li>
              <li>Media library connections</li>
            </ul>
          </SectionCard>

          <SectionCard title="Workspace" iconRight="🗂️">
            <div className="ui-muted" style={{ fontSize: 13 }}>
              Set defaults for timezone, language, and notifications.
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="ui-btn ui-link" href={ROUTES.profile}>
                Profile 👤
              </Link>
              <Link className="ui-btn ui-link" href={ROUTES.notifications}>
                Notifications 🔔
              </Link>
            </div>
          </SectionCard>

        </div>

        {/* ───────── APPEARANCE ───────── */}

        <SectionCard
          title={
            <div className="section-ellipse">
              <div className="section-ellipse-title">Appearance</div>
              <div className="section-ellipse-subtitle">
                Choose your default theme. It will be saved automatically.
              </div>
            </div>
          }
        >
          <ThemeSwitcher />
        </SectionCard>

        {/* ───────── ACCESS ───────── */}

        <SectionCard title="Access & Plans" iconRight="🧾">

          <div className="ui-muted" style={{ fontSize: 13 }}>
            Manage your account role and plan in one place.
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>

            <Link className="ui-btn ui-link" href={ROUTES.users}>
              Users 👥
            </Link>

            <Link className="ui-btn ui-link" href={ROUTES.roles}>
              Roles 🛡️
            </Link>

            <Link className="ui-btn ui-link" href={ROUTES.tiers}>
              Tiers 💳
            </Link>

            <Link className="ui-btn ui-link" href={ROUTES.addons}>
              Add-ons 🧩
            </Link>

            <Link className="ui-btn ui-link" href={ROUTES.pricing}>
              Pricing 🏷️
            </Link>

          </div>

        </SectionCard>

      </div>
    </AppPageTemplate>
  );
}
