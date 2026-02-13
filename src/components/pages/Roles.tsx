"use client";

import React from "react";
import Link from "next/link";

import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';

const WIKI_HOME_URL = "https://github.com/MutluRenegado/Social-Media-Manager-Docs/wiki/";

const ROUTES = {
  pricing: "/admin/settings/pricing",
  tiers: "/admin/settings/tiers",
  roles: "/admin/settings/roles",
  users: "/admin/settings/users",
  profile: "/admin/preferences/profile",
};

export default function RolesPermissions() {
  return (
    <AppPageTemplate
      title="Roles & Permissions"
      subtitle="Understand access rules and how permissions keep your content secure."
      actions={
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Link className="ui-btn" href={ROUTES.users}>
            Your account
          </Link>
          <Link className="ui-btn" href={ROUTES.tiers}>
            Tiers
          </Link>
          <Link className="ui-btn ui-btn-primary" href={ROUTES.pricing}>
            Upgrade
          </Link>
        </div>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>
        {/* Documentation (same as Users page: button only, no raw URL link) */}
        <SectionCard
          title="Documentation"
          subtitle="Guides and best practices for roles, access, and security."
          right={
            <a className="ui-btn ui-btn-primary" href={WIKI_HOME_URL} target="_blank" rel="noreferrer">
              Open Wiki
            </a>
          }
        >
          <div className="ui-muted" style={{ fontSize: 13 }}>
            Need the full explanation? Open the Wiki for detailed examples and troubleshooting.
          </div>
        </SectionCard>

        {/* Main roles */}
        <SectionCard
          title="Main roles"
          subtitle="Most accounts are User. Admin is for platform management."
        >
          <div className="ui-grid">
            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 10 }}>
                <div style={{ fontWeight: 950 }}>User</div>
                <div className="ui-muted" style={{ fontSize: 13 }}>
                  Create and manage your own content. Your access also depends on your active workspace membership.
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <span className="ui-pill">Create content</span>
                  <span className="ui-pill">Edit own content</span>
                  <span className="ui-pill">View own settings</span>
                </div>
                <div className="ui-muted" style={{ fontSize: 12 }}>
                  Tip: Check your role in <Link href={ROUTES.users}>Users</Link>.
                </div>
              </div>
            </div>

            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 10 }}>
                <div style={{ fontWeight: 950 }}>Admin</div>
                <div className="ui-muted" style={{ fontSize: 13 }}>
                  Manage platform-wide settings, billing configuration, and user administration.
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <span className="ui-pill">Manage tiers</span>
                  <span className="ui-pill">Manage pricing</span>
                  <span className="ui-pill">Manage users</span>
                </div>
                <div className="ui-muted" style={{ fontSize: 12 }}>
                  Admin actions should be used carefully to keep teams and content secure.
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Permissions matrix */}
        <SectionCard
          title="Permissions matrix"
          subtitle="Simple rules: you control your own content; admins manage platform-wide settings."
          right={<span className="ui-pill">Safe by default</span>}
        >
          <div style={{ overflowX: "auto" }}>
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>User</th>
                  <th>Admin</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Create content</td>
                  <td>✅</td>
                  <td>✅</td>
                </tr>
                <tr>
                  <td>Edit own content</td>
                  <td>✅</td>
                  <td>✅</td>
                </tr>
                <tr>
                  <td>Edit other users’ content</td>
                  <td>—</td>
                  <td>✅</td>
                </tr>
                <tr>
                  <td>Change tiers &amp; billing settings</td>
                  <td>—</td>
                  <td>✅</td>
                </tr>
                <tr>
                  <td>Manage platform configuration</td>
                  <td>—</td>
                  <td>✅</td>
                </tr>
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* Tips */}
        <SectionCard title="Tips" subtitle="Quick actions to resolve access and plan questions.">
          <div className="ui-card" style={{ boxShadow: "none" }}>
            <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 8 }}>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "rgba(15,23,42,.85)" }}>
                <li>
                  Check your current role and plan in <Link href={ROUTES.users}>Users</Link>.
                </li>
                <li>
                  Need more limits? Compare plans in <Link href={ROUTES.tiers}>Tiers</Link> or{" "}
                  <Link href={ROUTES.pricing}>Pricing</Link>.
                </li>
                <li>
                  Update your timezone and defaults in <Link href={ROUTES.profile}>Profile</Link>.
                </li>
              </ul>
            </div>
          </div>
        </SectionCard>

        {/* Related */}
        <SectionCard title="Related" subtitle="Plan limits and account settings.">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link className="ui-btn" href={ROUTES.users}>
              Users
            </Link>
            <Link className="ui-btn" href={ROUTES.tiers}>
              Tiers &amp; Limits
            </Link>
            <Link className="ui-btn" href={ROUTES.pricing}>
              Pricing
            </Link>
            <Link className="ui-btn" href={ROUTES.profile}>
              Profile
            </Link>
          </div>
        </SectionCard>
      </div>
    </AppPageTemplate>
  );
}
