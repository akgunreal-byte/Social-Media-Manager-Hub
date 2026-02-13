"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

type MenuItem =
  | { type: "link"; label: string; href: string }
  | { type: "button"; label: string; onSelect: () => Promise<void> | void }
  | { type: "divider" };

export default function AccessibleMenu({
  userLabel,
  subtitle,
  items,
}: {
  userLabel: string;
  subtitle?: string;
  items: MenuItem[];
}) {
  const menuId = useId().replaceAll(":", "");
  const buttonId = `${menuId}-btn`;
  const listId = `${menuId}-list`;

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const close = () => setOpen(false);
  const toggle = () => setOpen((v) => !v);

  // Close on outside click
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) close();
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Focus first item when opened
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLElement>(`#${listId} [data-menuitem="true"]`);
      first?.focus();
    });
  }, [open, listId]);

  function focusButton() {
    requestAnimationFrame(() => {
      const b = document.getElementById(buttonId) as HTMLButtonElement | null;
      b?.focus();
    });
  }

  function moveFocus(dir: 1 | -1) {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(`#${listId} [data-menuitem="true"]`)
    );
    if (!nodes.length) return;

    const active = document.activeElement as HTMLElement | null;
    const idx = Math.max(0, nodes.findIndex((n) => n === active));
    const next = Math.min(nodes.length - 1, Math.max(0, idx + dir));
    nodes[next]?.focus();
  }

  return (
    <div ref={rootRef} style={{ position: "relative" }}>
      {/* Toggle button */}
      <button
        id={buttonId}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={listId}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 12px",
          borderRadius: 12,
          border: "1px solid var(--border)",
          background: open
            ? "color-mix(in srgb, var(--surface2) 45%, var(--surface) 55%)"
            : "var(--surface)",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        {/* ✅ Image toggle from /public/accessible */}
        <img
          src="/accessible/menu.png"
          alt="Menu"
          width={18}
          height={18}
          style={{
            display: "block",
            borderRadius: 6,
            transform: open ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 160ms ease",
          }}
        />

        <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.1, textAlign: "left" }}>
          <span style={{ fontSize: 12, fontWeight: 900, color: "var(--foreground)" }}>
            {userLabel}
          </span>
          <span style={{ fontSize: 12, color: "var(--foreground)", opacity: 0.75 }}>
            {subtitle ?? "Signed in"}
          </span>
        </span>

        <span style={{ marginLeft: 6, color: "var(--foreground)", opacity: 0.7, fontWeight: 900 }}>
          {open ? "▾" : "▸"}
        </span>
      </button>

      {/* Menu */}
      {open ? (
        <div
          id={listId}
          role="menu"
          aria-labelledby={buttonId}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
              focusButton();
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              moveFocus(1);
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              moveFocus(-1);
            }
            if (e.key === "Tab") {
              // Keep it simple: close on tab out
              close();
            }
          }}
          style={{
            position: "absolute",
            right: 0,
            top: "calc(100% + 8px)",
            minWidth: 220,
            background: "var(--surface)",
            borderRadius: 14,
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow)",
            padding: 8,
            zIndex: 9999,
          }}
        >
          {items.map((it, idx) => {
            if (it.type === "divider") {
              return (
                <div
                  key={`div-${idx}`}
                  style={{ height: 1, background: "var(--border)", margin: "8px 4px" }}
                />
              );
            }

            if (it.type === "link") {
              return (
                <Link
                  key={`lnk-${it.href}`}
                  href={it.href}
                  role="menuitem"
                  tabIndex={-1}
                  data-menuitem="true"
                  onClick={() => close()}
                  style={{
                    display: "block",
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    background: "var(--surface)",
                    fontWeight: 900,
                    color: "var(--foreground)",
                    textDecoration: "none",
                    marginTop: idx === 0 ? 0 : 8,
                  }}
                >
                  {it.label}
                </Link>
              );
            }

            // button
            return (
              <button
                key={`btn-${it.label}-${idx}`}
                type="button"
                role="menuitem"
                tabIndex={-1}
                data-menuitem="true"
                onClick={async () => {
                  close();
                  await it.onSelect();
                  focusButton();
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  cursor: "pointer",
                  fontWeight: 900,
                  color: "var(--foreground)",
                  marginTop: idx === 0 ? 0 : 8,
                }}
              >
                {it.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
