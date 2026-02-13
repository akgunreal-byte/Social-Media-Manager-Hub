"use client";

import { useState } from "react";

export default function DocsWidget() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(true)}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          background: "#2563eb",
          color: "#fff",
          border: "none",
          padding: "14px 18px",
          borderRadius: 16,
          fontSize: 15,
          cursor: "pointer",
          boxShadow: "0 12px 30px rgba(37,99,235,.35)",
          zIndex: 1000
        }}
      >
        📚 Help
      </button>

      {/* Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.35)",
            zIndex: 1000
          }}
        />
      )}

      {/* Panel */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          height: "100%",
          width: 420,
          background: "#fff",
          boxShadow: "-10px 0 40px rgba(0,0,0,.2)",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform .3s ease",
          zIndex: 1001,
          display: "flex",
          flexDirection: "column"
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 18px",
            background: "#2563eb",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <strong>📚 Help Center</strong>

          <button
            onClick={() => setOpen(false)}
            style={{
              background: "transparent",
              border: "none",
              color: "white",
              fontSize: 20,
              cursor: "pointer"
            }}
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div style={{ padding: 12, borderBottom: "1px solid #eee" }}>
          <input
            placeholder="Search docs..."
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #ddd",
              fontSize: 14
            }}
          />
        </div>

        {/* Docs iframe */}
        <iframe
          src="/docs"
          style={{
            flex: 1,
            border: "none",
            background: "#fff"
          }}
        />
      </div>
    </>
  );
}
