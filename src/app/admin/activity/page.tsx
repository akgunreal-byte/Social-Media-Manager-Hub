"use client";

import React, { useMemo } from "react";
import AppPageTemplate from "@/components/ui/AppPageTemplate";
import SectionCard from "@/components/ui/SectionCard";
import { useAuthContext } from "@/contexts/AuthContext";
import ActivityMindMap, { MindNode } from "@/components/activity/ActivityMindMap";

export default function Page() {
  const { user } = useAuthContext();

  const center = useMemo<MindNode>(
    () => ({
      id: "center",
      label: "Current Workspace",
      sub: user?.email ? `Signed in as ${user.email}` : "Overview of your activity",
      icon: "🏢",
      href: "/admin/workspace",
    }),
    [user?.email]
  );

  const nodes = useMemo<MindNode[]>(
    () => [
      { id: "ws", label: "Workspaces", sub: "Switch & manage", icon: "🗂️", href: "/admin/workspace" },
      { id: "teams", label: "Teams", sub: "Members & roles", icon: "👥", href: "/admin/workspace/teams" },
      { id: "billing", label: "Billing", sub: "Plan & add-ons", icon: "💳", href: "/admin/settings/pricing" },
      { id: "platforms", label: "Connections", sub: "LinkedIn / others", icon: "🔗", href: "/admin/preferences/profile" },
      { id: "drafts", label: "Drafts", sub: "Latest content work", icon: "📝", href: "/admin/workflow/drafts" },
      { id: "calendar", label: "Calendar", sub: "Upcoming schedule", icon: "🗓️", href: "/admin/workflow/calendar" },
    ],
    []
  );

  return (
    <AppPageTemplate
      title="Activity"
      icon="📈"
      subtitle="A visual view of what you’re working on"
      twoColumn={false}
    >
      <SectionCard
        id="mind"
        title="Mind view"
        subtitle="Your workspaces and professional activity at a glance"
      >
        <ActivityMindMap center={center} nodes={nodes} height={380} />
      </SectionCard>
    </AppPageTemplate>
  );
}
