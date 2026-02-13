"use client";

import React from "react";
import Link from "next/link";

type Node = {
  title: string;
  desc?: string;
  href?: string; // optional
  children?: Node[];
};

const STRUCTURE: Node[] = [
  {
    title: "Core Platform",
    desc: "The main workspace system: auth, teams, workspaces, navigation, billing foundation.",
    children: [
      { title: "Auth", desc: "Login, signup, session, user profile." },
      { title: "Teams", desc: "Invites, roles, members, team workspaces." },
      { title: "Workspaces", desc: "Create/select workspace, workspace context, active workspace." },
      { title: "Billing", desc: "Plans, tiers, add-ons, Stripe mapping." },
      { title: "Settings", desc: "Preferences, notifications, account settings." },
    ],
  },
  {
    title: "Apps",
    desc: "Feature apps that run inside the platform (like mini-products).",
    children: [
      {
        title: "Social Media Manager",
        desc: "Create content, manage assets, schedule, and publish.",
        children: [
          { title: "Workflow Tools", desc: "Article, Media, Hashtags, Links, Timing, Publishing." },
          { title: "Templates", desc: "Reusable content patterns for faster creation." },
          { title: "Exports", desc: "Export content packs for posting." },
        ],
      },
      {
        title: "Future Apps",
        desc: "Add more apps later (translation, analytics, AI assistants, etc.).",
        children: [
          { title: "YouTube Translator", desc: "Translate title/description per language." },
          { title: "Brand Voice Assistant", desc: "Keep tone consistent across posts." },
        ],
      },
    ],
  },
  {
    title: "Modules",
    desc: "Reusable business capabilities that can be enabled per workspace/team.",
    children: [
      { title: "Widgets", desc: "Small features you can turn on/off." },
      { title: "Bundles", desc: "Packages of widgets (starter pack, pro pack)." },
      { title: "Marketplace", desc: "Where users browse and activate add-ons." },
    ],
  },
  {
    title: "Elements",
    desc: "Building blocks used everywhere in the UI.",
    children: [
      { title: "UI Components", desc: "Cards, buttons, menus, layout shells." },
      { title: "Pages", desc: "Overview pages, menu pages, public pages." },
      { title: "Helpers", desc: "Formatting, IDs, validations, utilities." },
    ],
  },
];

function TreeNode({ node, depth = 0 }: { node: Node; depth?: number }) {
  const pad = 10 + depth * 14;

  return (
    <div style={{ paddingLeft: pad, minWidth: 0 }}>
      <div
        className="ui-card"
        style={{
          padding: 12,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 10,
          minWidth: 0,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 950,
              color: "var(--foreground)",
              fontSize: 13,
              lineHeight: 1.2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {node.title}
          </div>

          {node.desc ? (
            <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12, lineHeight: 1.5 }}>
              {node.desc}
            </div>
          ) : null}
        </div>

        {node.href ? (
          <Link
            href={node.href}
            className="ui-btn ui-btn-secondary"
            style={{ whiteSpace: "nowrap", flex: "0 0 auto" }}
          >
            Open →
          </Link>
        ) : (
          <span
            style={{
              color: "var(--muted)",
              fontSize: 12,
              fontWeight: 900,
              whiteSpace: "nowrap",
              flex: "0 0 auto",
            }}
          >
            Section
          </span>
        )}
      </div>

      {node.children?.length ? (
        <div style={{ display: "grid", gap: 8, marginTop: 8, minWidth: 0 }}>
          {node.children.map((child) => (
            <TreeNode key={child.title} node={child} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function MenuProjectStructurePage() {
  return (
    <div
      className="dash-overview"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 14,
        alignItems: "start",
        minWidth: 0,
        position: "relative",
        zIndex: 1,
      }}
    >
      <section
        className="dash-overview__main"
        style={{
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* HEADER */}
        <div className="ui-card" style={{ padding: 14 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 900,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: 0.6,
            }}
          >
            Menu
          </div>

          <h2 style={{ margin: "6px 0 0", color: "var(--foreground)" }}>
            Project Structure
          </h2>

          <p style={{ marginTop: 8, color: "var(--muted)", fontSize: 13, lineHeight: 1.55 }}>
            This page explains how the app is organized: the core platform, apps, modules,
            and UI elements. It helps users understand where they are and what they can do.
          </p>
        </div>

        {/* STRUCTURE TREE */}
        <div className="ui-card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 950, color: "var(--foreground)", fontSize: 14 }}>
            Structure Map
          </div>

          <div style={{ marginTop: 10, display: "grid", gap: 10, minWidth: 0 }}>
            {STRUCTURE.map((n) => (
              <TreeNode key={n.title} node={n} />
            ))}
          </div>
        </div>

        {/* HOW TO USE */}
        <div className="ui-card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 950, color: "var(--foreground)", fontSize: 14 }}>
            How to use the system
          </div>

          <ol
            style={{
              marginTop: 10,
              paddingLeft: 18,
              color: "var(--muted)",
              fontSize: 12,
              lineHeight: 1.7,
            }}
          >
            <li>Create or select a workspace.</li>
            <li>Add items (drafts, assets, hashtag sets, plans) into the workspace.</li>
            <li>Use apps/tools to transform items into finished content.</li>
            <li>Enable widgets/bundles when you need more capabilities.</li>
          </ol>

          <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 12, lineHeight: 1.6 }}>
            Tip: Everything stays organized because each workspace is its own “project container”.
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 1100px) {
          .dash-overview {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
