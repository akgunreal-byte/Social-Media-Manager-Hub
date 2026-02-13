"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/contexts/AuthContext";

type Option = {
  id: string;
  title: string;
  desc: string;
  path: string;
  emoji: string;
  disabled?: boolean;
};

const OPTIONS: Option[] = [
  {
    id: "article",
    title: "Article",
    desc: "Create drafts, generate hashtags, manage articles and media.",
    path: "/admin/start/create/workspace/article",
    emoji: "📝",
  },
  {
    id: "post",
    title: "Post",
    desc: "Create posts, content items, and media.",
    path: "/admin/start/create/workspace/post",
    emoji: "🏢",
  },
  {
    id: "team",
    title: "Team",
    desc: "Invite people and collaborate across shared workspaces.",
    path: "/admin/workspace/teams",
    emoji: "👥",
  },
  {
    id: "campaign",
    title: "Campaign",
    desc: "Group posts and schedules together (coming soon).",
    path: "#",
    emoji: "🚀",
    disabled: true,
  },
];

export default function WhatWillYouCreatePage() {
  const { user, loading } = useAuthContext();
  const router = useRouter();

  const [toast, setToast] = useState<string | null>(null);
  const [routing, setRouting] = useState(false);

  /* ======================================
     TOAST
  ====================================== */

  function showToast(msg: string) {
    setToast(msg);

    setTimeout(() => {
      setToast(null);
    }, 2200);
  }

  /* ======================================
     CLICK HANDLER
  ====================================== */

  function handleClick(opt: Option) {
    if (routing) return;

    if (opt.disabled) return;

    if (loading) {
      showToast("Checking login...");
      return;
    }

    if (!user) {
      showToast("Please login first");
      return;
    }

    if (opt.path && opt.path !== "#") {
      setRouting(true);

      router.push(opt.path);
    }
  }

  /* ======================================
     UI
  ====================================== */

  return (
    <div
      style={{
        padding: 20,
        maxWidth: 1100,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* TOAST */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            background: "#2563eb",
            color: "white",
            padding: "12px 18px",
            borderRadius: 12,
            fontWeight: 900,
            zIndex: 9999,
            boxShadow: "0 8px 30px rgba(0,0,0,.25)",
          }}
        >
          {toast}
        </div>
      )}

      {/* HEADER */}
      <div className="ui-card" style={{ padding: 14 }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 900,
            color: "var(--muted)",
            textTransform: "uppercase",
          }}
        >
          Start Working
        </div>

        <h2>What will you create?</h2>

        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Choose what you’d like to start with.
        </p>
      </div>

      {/* GRID */}
      <div
        style={{
          display: "grid",
          gap: 14,
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        }}
      >
        {OPTIONS.map((opt) => {
          const isDisabled = opt.disabled || routing;

          return (
            <div
              key={opt.id}
              onClick={() => handleClick(opt)}
              className="ui-card"
              style={{
                padding: 16,
                borderRadius: 18,
                minHeight: 170,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: isDisabled ? 0.5 : 1,
                cursor: isDisabled ? "not-allowed" : "pointer",
                transition: "0.2s",
              }}
            >
              <div>
                <div style={{ fontSize: 34 }}>{opt.emoji}</div>

                <div style={{ fontWeight: 950, fontSize: 14 }}>
                  {opt.title}
                </div>

                <div style={{ color: "var(--muted)", fontSize: 12 }}>
                  {opt.desc}
                </div>
              </div>

              <div style={{ fontWeight: 950, fontSize: 12 }}>
                {opt.disabled ? "Coming soon" : routing ? "Loading..." : "Create →"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
