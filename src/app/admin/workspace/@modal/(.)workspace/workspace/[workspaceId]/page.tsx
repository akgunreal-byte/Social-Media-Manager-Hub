"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function Page() {
  // ✅ Next.js 15: in client components, do NOT receive `params` as props.
  // Use `useParams()` instead to avoid build-time type errors.
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = (params?.workspaceId ?? "") as string;
  const router = useRouter();

  // Lock background scroll while modal is open (especially important on mobile)
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Workspace"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0,0,0,0.48)",
        display: "grid",
        placeItems: "center",
        padding: 12,
      }}
      onClick={() => router.back()}
    >
      <div
        className="ui-card ui-card--front"
        style={{
          width: "min(840px, 100%)",
          maxHeight: "min(86vh, 820px)",
          overflow: "auto",
          borderRadius: 18,
          padding: 14,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontWeight: 950, fontSize: 16 }}>Workspace</div>
            <div className="ui-muted" style={{ marginTop: 6, fontSize: 12 }}>
              workspaceId: <b>{workspaceId || "-"}</b>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {/* If user refreshes while modal is open, router.back() may not exist — provide a safe link */}
            <Link href="/admin/workspace" className="ui-btn ui-btn-secondary" prefetch>
              ← Back
            </Link>
            <button type="button" className="ui-btn ui-btn-primary" onClick={() => router.back()}>
              Close
            </button>
          </div>
        </div>

        <div className="ui-muted" style={{ marginTop: 12, fontSize: 13, lineHeight: 1.45 }}>
          This is the <b>modal intercept</b>. It opens on top of <b>/admin/workspace</b> when you click “Open
          workspace”. If you open the URL in a new tab, you’ll see the full page route instead.
        </div>

        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          <section className="ui-card" style={{ padding: 14, borderRadius: 16 }}>
            <div style={{ fontWeight: 950 }}>Next steps</div>
            <div className="ui-muted" style={{ marginTop: 6, fontSize: 13, lineHeight: 1.4 }}>
              Replace this placeholder with your real workspace dashboard (members, settings, widgets, billing, etc.).
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
