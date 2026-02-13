"use client";

import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function ConstructionPage() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-5 md:p-10 text-white overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at top left, #0e61cb 0%, #020617 45%, #020617 100%)",
        backgroundAttachment: "fixed",
        margin: 0,
      }}
    >
      <div
        style={{
          width: "100%",
          padding: "60px 80px",
          background:
            "linear-gradient(135deg, rgba(14,97,203,0.28), rgba(255,255,255,0.04))",
          backdropFilter: "blur(14px)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 40,
          }}
        >
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "linear-gradient(135deg,#0e61cb,#c7b9ff)",
              }}
            />
            <div>
              <div style={{ fontWeight: 700 }}>forgetsocialmedia.space</div>
              <div style={{ fontSize: 13, opacity: 0.7 }}>
                ANM Labs · Social Media Manager
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <ThemeToggle />
            <Link
              href="/login"
              style={{
                padding: "10px 18px",
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,.25)",
                textDecoration: "none",
                color: "white",
              }}
            >
              Admin Login →
            </Link>
          </div>
        </div>

        {/* Badge */}
        <div
          style={{
            display: "inline-block",
            padding: "6px 16px",
            borderRadius: 999,
            background: "rgba(16,185,129,.15)",
            border: "1px solid rgba(16,185,129,.35)",
            color: "#a7f3d0",
            fontWeight: 700,
            marginBottom: 24,
          }}
        >
          🚧 UNDER CONSTRUCTION
        </div>

        {/* Title */}
        <h1 style={{ fontSize: 46, fontWeight: 800, marginBottom: 16 }}>
          We’re building a better way to publish.
        </h1>

        <p style={{ opacity: 0.8, maxWidth: 650, marginBottom: 36 }}>
          This website is currently being prepared.
          <br />
          The admin dashboard is live for internal testing.
          <br />
          Public launch is coming soon.
        </p>

        {/* Buttons */}
        <div style={{ display: "flex", gap: 14, marginBottom: 48 }}>
          <a
            href="mailto:contact@forgetsocialmedia.space"
            style={{
              padding: "10px 20px",
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,.25)",
              color: "white",
              textDecoration: "none",
            }}
          >
            Contact
          </a>

          <div
            style={{
              padding: "10px 22px",
              borderRadius: 14,
              background: "#2563eb",
              color: "white",
              fontWeight: 700,
              opacity: 0.6,
              userSelect: "none",
              cursor: "default",
            }}
          >
            Enter dashboard
          </div>
        </div>

        {/* Features */}
        <div
          style={{
            padding: 28,
            borderRadius: 20,
            background: "rgba(255,255,255,.05)",
            border: "1px solid rgba(255,255,255,.12)",
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 12 }}>
            What’s included in the dashboard
          </div>

          <ul style={{ lineHeight: "1.9", opacity: 0.9 }}>
            <li>• Workspaces + publishing workflow</li>
            <li>• AI helpers (summaries / rewrites / hashtags)</li>
            <li>• LinkedIn publishing (personal + company pages)</li>
            <li>• Plans & add-ons model</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
