"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';
import { useAuthContext } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase/firebase-config';

const ROUTES = {
  workspaces: "/admin/workspace",
  template: "/admin/workspace/template", // ✅ added
  addons: "/admin/settings/addons",
  marketplace: "/addons",
  article: "/admin/workflow/article",
  media: "/admin/workflow/media",
  hashtags: "/admin/workflow/hashtags",
  links: "/admin/workflow/links",
  calendar: "/admin/workflow/timing",
  publishing: "/admin/workflow/publishing",
  bulkPublishing: "/admin/workflow/bulk-publishing",
};

export default function Page() {
  const { user } = useAuthContext();
  const [ctx, setCtx] = useState<{ teamId: string | null; wsId: string | null }>({
    teamId: null,
    wsId: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!user?.uid) return;

      const usnap = await getDoc(doc(db, "users", user.uid));
      const teamId = (usnap.exists() ? (usnap.data() as any)?.activeTeamId : null) ?? null;
      const wsId = (usnap.exists() ? (usnap.data() as any)?.activeWorkspaceId : null) ?? null;

      if (!cancelled) setCtx({ teamId, wsId });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const ready = !!ctx.teamId && !!ctx.wsId;

  // ✅ helper to build template URL
  const templateHref = ctx.wsId
    ? `${ROUTES.template}?workspaceId=${encodeURIComponent(ctx.wsId)}`
    : ROUTES.template;

  // (Optional) If you want to pass workspaceId into tools too:
  const withWs = (href: string) =>
    ctx.wsId ? `${href}?workspaceId=${encodeURIComponent(ctx.wsId)}` : href;

  return (
    <AppPageTemplate
      title="Workspace Home"
      subtitle="Start fresh: choose a workflow tool, then add widgets/bundles when needed."
    >
      {!ready ? (
        <SectionCard
          title="No active workspace yet"
          subtitle="Pick or create a workspace first, then you’ll land here."
        >
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="ui-btn ui-btn-primary" href={ROUTES.workspaces}>
              Go to Workspaces
            </Link>
          </div>
        </SectionCard>
      ) : (
        <>
          {/* ✅ NEW: Quick jump to your clean template page */}
          <SectionCard
            title="Workspace template"
            subtitle="This opens the clean template view for your currently selected workspace."
          >
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="ui-btn ui-btn-primary" href={templateHref}>
                Open Workspace Template
              </Link>

              <Link className="ui-btn" href={ROUTES.workspaces}>
                ↩ Back to Workspaces
              </Link>
            </div>
          </SectionCard>

          <SectionCard
            title="Start working"
            subtitle="Open a tool and create your first asset inside this workspace."
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 10,
              }}
            >
              {/* If you DON'T want workspaceId in these URLs, replace with ROUTES.article etc. */}
              <QuickCard href={withWs(ROUTES.article)} icon="📝" title="Article Manager" desc="Draft, rewrite, save posts." />
              <QuickCard href={withWs(ROUTES.media)} icon="🎬" title="Media Manager" desc="Upload and organize assets." />
              <QuickCard href={withWs(ROUTES.hashtags)} icon="#️⃣" title="Hashtag Manager" desc="Generate & store hashtag sets." />
              <QuickCard href={withWs(ROUTES.links)} icon="🔗" title="Link Manager" desc="Attach links and CTAs." />
              <QuickCard href={withWs(ROUTES.calendar)} icon="🗓️" title="Calendar" desc="Plan and schedule content." />
              <QuickCard href={withWs(ROUTES.publishing)} icon="🚀" title="Publishing" desc="Finalize & export/publish." />
              <QuickCard href={withWs(ROUTES.bulkPublishing)} icon="📣" title="Bulk Publishing" desc="Publish multiple scheduled items in one go." />
            </div>
          </SectionCard>

          <SectionCard
            title="Widgets & bundles"
            subtitle="Unlock add-ons for this team/workspace to expand capabilities."
          >
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="ui-btn ui-btn-primary" href={ROUTES.addons}>
                ⚙️ Manage Add-ons
              </Link>
              <Link className="ui-btn ui-btn-secondary" href={ROUTES.marketplace}>
                🧩 Browse Marketplace
              </Link>
              <Link className="ui-btn" href={ROUTES.workspaces}>
                ↩ Back to Workspaces
              </Link>
            </div>
          </SectionCard>
        </>
      )}
    </AppPageTemplate>
  );
}

function QuickCard({
  href,
  icon,
  title,
  desc,
}: {
  href: string;
  icon: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="ui-card"
      style={{
        padding: 14,
        borderRadius: 16,
        textDecoration: "none",
        border: "1px solid var(--border)",
        background:
          "linear-gradient(180deg, color-mix(in srgb, var(--surface2) 35%, transparent 65%), var(--surface))",
        boxShadow: "var(--shadow)",
        display: "grid",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div
          aria-hidden
          style={{
            width: 34,
            height: 34,
            borderRadius: 14,
            display: "grid",
            placeItems: "center",
            border: "1px solid var(--border)",
            background: "color-mix(in srgb, var(--surface2) 65%, transparent 35%)",
          }}
        >
          {icon}
        </div>
        <div style={{ fontWeight: 950 }}>{title}</div>
      </div>
      <div className="ui-muted" style={{ fontSize: 12, lineHeight: 1.35 }}>
        {desc}
      </div>
    </Link>
  );
}
