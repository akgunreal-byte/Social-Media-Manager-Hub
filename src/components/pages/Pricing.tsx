"use client";

import React from "react";
import Link from "next/link";

import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';

const WIKI_HOME_URL = "https://github.com/MutluRenegado/Social-Media-Manager-Docs/wiki/";
const WIKI_PRICING_TIERS_URL =
  "https://github.com/MutluRenegado/Social-Media-Manager-Docs/wiki/Pricing-&-Tiers";

const ROUTES = {
  pricing: "/admin/settings/pricing",
  tiers: "/admin/settings/tiers",
  roles: "/admin/settings/roles",
  users: "/admin/settings/users",
  profile: "/admin/preferences/profile",
  notifications: "/admin/preferences/notifications",
};

type PlanCardProps = {
  title: string;
  tag: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  highlight?: boolean;
};

function PlanCard(props: PlanCardProps) {
  const { title, tag, description, bullets, ctaLabel, ctaHref, highlight } = props;

  return (
    <div
      className="ui-card"
      style={{
        boxShadow: "none",
        borderColor: highlight ? "rgba(37,99,235,.30)" : "var(--border)",
        outline: highlight ? "2px solid rgba(37,99,235,.10)" : "none",
      }}
    >
      <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ fontWeight: 950 }}>{title}</div>
          <span className="ui-pill">{tag}</span>
        </div>

        <div className="ui-muted" style={{ fontSize: 13 }}>
          {description}
        </div>

        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "rgba(15,23,42,.85)" }}>
          {bullets.map((b) => (
            <li key={b} style={{ marginTop: 4 }}>
              {b}
            </li>
          ))}
        </ul>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 2 }}>
          <Link className={highlight ? "ui-btn ui-btn-primary" : "ui-btn"} href={ctaHref}>
            {ctaLabel}
          </Link>
          <Link className="ui-btn" href={ROUTES.tiers}>
            View limits
          </Link>
        </div>

        <div className="ui-muted" style={{ fontSize: 12 }}>
          Payments are handled via a secure checkout. You can cancel anytime.
        </div>
      </div>
    </div>
  );
}

export default function Pricing() {
  return (
    <AppPageTemplate
      title="Pricing"
      subtitle="Choose a plan that matches your workflow. Upgrades take effect immediately."
      actions={
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Link className="ui-btn" href={ROUTES.tiers}>
            See tier limits
          </Link>
          <Link className="ui-btn" href={ROUTES.users}>
            My account
          </Link>
        </div>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>
        {/* Documentation (same pattern as Users page: keep buttons only, no raw links) */}
        <SectionCard
          title="Documentation"
          subtitle="Plan explanations, billing FAQ, and feature comparisons."
          right={
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a className="ui-btn" href={WIKI_HOME_URL} target="_blank" rel="noreferrer">
                Wiki Home
              </a>
              <a className="ui-btn ui-btn-primary" href={WIKI_PRICING_TIERS_URL} target="_blank" rel="noreferrer">
                Pricing &amp; Tiers
              </a>
            </div>
          }
        >
          <div className="ui-muted" style={{ fontSize: 13 }}>
            Need help picking a plan? Open the Wiki to compare features and understand billing.
          </div>
        </SectionCard>

        {/* Plans */}
        <SectionCard
          title="Choose your plan"
          subtitle="Upgrade anytime to unlock higher limits and faster workflows."
          right={
            <Link className="ui-btn" href={ROUTES.tiers}>
              View limits
            </Link>
          }
        >
          <div className="ui-grid">
            <PlanCard
              title="🆓 Free"
              tag="Starter"
              description="For exploration and light usage."
              bullets={["Basic workflow tools", "Limited AI usage", "Occasional content creation"]}
              ctaLabel="Current plan / Manage"
              ctaHref={ROUTES.users}
            />

            <PlanCard
              title="⭐ Standard"
              tag="Most popular"
              description="For active creators and small teams."
              bullets={["Higher AI usage", "Faster workflows", "More publishing capacity"]}
              ctaLabel="Upgrade to Standard"
              ctaHref={ROUTES.users}
              highlight
            />

            <PlanCard
              title="🚀 Premium"
              tag="Pro"
              description="For agencies and high-volume publishing."
              bullets={["Maximum AI usage", "Campaign-ready", "Advanced team workflows"]}
              ctaLabel="Upgrade to Premium"
              ctaHref={ROUTES.users}
            />
          </div>
        </SectionCard>

        {/* Billing info */}
        <SectionCard title="Billing & upgrades" subtitle="How upgrades, renewals, and cancellations work.">
          <div className="ui-card" style={{ boxShadow: "none" }}>
            <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 8 }}>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "rgba(15,23,42,.85)" }}>
                <li>Upgrades take effect immediately.</li>
                <li>You can cancel anytime (your plan stays active until the end of the period).</li>
                <li>Invoices and payment history will appear in your account when available.</li>
              </ul>

              <div className="ui-muted" style={{ fontSize: 12 }}>
                Tip: To check your current plan, open <Link href={ROUTES.users}>My account</Link>.
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Related */}
        <SectionCard
          title="Related"
          subtitle="Account details, access control, and notification preferences."
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link className="ui-btn" href={ROUTES.users}>
              Users
            </Link>
            <Link className="ui-btn" href={ROUTES.roles}>
              Roles &amp; Permissions
            </Link>
            <Link className="ui-btn" href={ROUTES.tiers}>
              Tiers &amp; Limits
            </Link>
            <Link className="ui-btn" href={ROUTES.profile}>
              Profile
            </Link>
            <Link className="ui-btn" href={ROUTES.notifications}>
              Notifications
            </Link>
          </div>
        </SectionCard>
      </div>
    </AppPageTemplate>
  );
}
