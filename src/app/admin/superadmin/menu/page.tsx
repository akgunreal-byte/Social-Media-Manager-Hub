"use client";

import React, { useEffect, useMemo, useState } from "react";
import { auth } from '@/lib/firebase/firebase-config';

const SUPERADMIN_EMAIL = "akgnmutlu@gmail.com";

const GROUPS = [
  "Dashboard",
  "Workspace",
  "Workflow",
  "Global Settings",
  "Users",
  "Authentication",
] as const;

type MenuGroup = (typeof GROUPS)[number];

const BADGES = ["", "NEW", "ADMIN", "BETA", "PRO", "PAID"] as const;

type Badge = (typeof BADGES)[number];

type MenuItem = {
  label: string;
  href: string;
  group: MenuGroup;
  badge?: Badge;
};

export default function Page() {
  const [email, setEmail] = useState<string>("");
  const [verified, setVerified] = useState<boolean>(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [msg, setMsg] = useState<string>("");

  const isSuperadmin = useMemo(() => {
    return email.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase() && verified;
  }, [email, verified]);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      setLoading(true);
      setMsg("");
      try {
        if (!u) {
          setEmail("");
          setVerified(false);
          setItems([]);
          return;
        }

        setEmail(u.email || "");
        setVerified(!!u.emailVerified);

        // Load menu only if superadmin
        if ((u.email || "").toLowerCase() === SUPERADMIN_EMAIL.toLowerCase() && u.emailVerified) {
          await loadMenu();
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadMenu() {
    setMsg("");
    const u = auth.currentUser;
    if (!u) return;

    const token = await u.getIdToken(true);
    const res = await fetch("/api/superadmin/menu", {
      headers: { authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) {
      setMsg(`Error: ${data?.error || "Failed to load"}`);
      return;
    }

    const incoming = Array.isArray(data?.menu) ? (data.menu as any[]) : [];
    const normalized: MenuItem[] = incoming
      .map((x) => normalizeMenuItem(x))
      .filter(Boolean) as MenuItem[];

    setItems(normalized);
  }

  async function saveMenu() {
    setSaving(true);
    setMsg("");
    try {
      const u = auth.currentUser;
      if (!u) return;

      // basic validation
      for (const it of items) {
        if (!it.label?.trim() || !it.href?.trim()) {
          setMsg("Error: Every item must have Label + Href");
          return;
        }
        if (!it.href.startsWith("/")) {
          setMsg(`Error: Href must start with "/" (bad: ${it.href})`);
          return;
        }
      }

      const token = await u.getIdToken(true);
      const res = await fetch("/api/superadmin/menu", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ menu: items }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMsg(`Error: ${data?.error || "Failed to save"}`);
        return;
      }

      setMsg("Saved ✅");
    } finally {
      setSaving(false);
    }
  }

  function update(i: number, patch: Partial<MenuItem>) {
    setItems((prev) => prev.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  }

  function remove(i: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  }

  function add() {
    setItems((prev) => [
      ...prev,
      { label: "New Item", href: "/admin/dashboard", group: "Dashboard", badge: "" },
    ]);
  }

  function move(i: number, dir: -1 | 1) {
    setItems((prev) => {
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const copy = [...prev];
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
      return copy;
    });
  }

  const groupedPreview = useMemo(() => {
    const map = new Map<MenuGroup, MenuItem[]>();
    for (const g of GROUPS) map.set(g, []);
    for (const it of items) map.get(it.group)?.push(it);
    return map;
  }, [items]);

  if (loading) return <div className="ui-card" style={{ padding: 14 }}>Loading…</div>;
  if (!auth.currentUser) return <div className="ui-card" style={{ padding: 14 }}>Please sign in.</div>;

  if (!isSuperadmin) {
    return (
      <div className="ui-card" style={{ padding: 14 }}>
        <div style={{ fontWeight: 950, color: "var(--foreground)" }}>Access denied</div>
        <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13, lineHeight: 1.6 }}>
          Only <b>{SUPERADMIN_EMAIL}</b> can view and edit this page.
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {/* Header */}
      <div className="ui-card" style={{ padding: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 900, color: "var(--muted)", textTransform: "uppercase" }}>
          SUPERADMIN
        </div>
        <h2 style={{ margin: "6px 0 0", color: "var(--foreground)" }}>Menu Control Room</h2>
        <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13, lineHeight: 1.6 }}>
          Edit sidebar menu items stored in Firestore. Use dropdowns to select which section (group) each item belongs to.
        </div>
      </div>

      {/* Actions */}
      <div className="ui-card" style={{ padding: 14 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={loadMenu} className="ui-card" style={btnStyle}>
            Reload
          </button>

          <button
            onClick={saveMenu}
            disabled={saving}
            className="ui-card"
            style={{ ...btnStyle, opacity: saving ? 0.7 : 1, cursor: saving ? "not-allowed" : "pointer" }}
          >
            {saving ? "Saving…" : "Save"}
          </button>

          {msg ? <div style={{ color: "var(--muted)", fontSize: 13 }}>{msg}</div> : null}
        </div>
      </div>

      {/* Editor */}
      <div className="ui-card" style={{ padding: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ fontWeight: 950, color: "var(--foreground)", fontSize: 14 }}>Menu Items</div>
          <button onClick={add} style={addBtn}>
            + Add item
          </button>
        </div>

        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          {items.length === 0 ? (
            <div style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.6 }}>
              No items yet. Click <b>Add item</b> to create one.
            </div>
          ) : null}

          {items.map((it, idx) => (
            <div
              key={`${it.href}-${idx}`}
              className="ui-card"
              style={{
                padding: 12,
                borderRadius: 14,
                border: "1px solid var(--border)",
                background: "var(--surface)",
                display: "grid",
                gridTemplateColumns: "1.1fr 1.6fr 1fr 0.9fr auto",
                gap: 10,
                alignItems: "center",
              }}
            >
              <input
                value={it.label}
                onChange={(e) => update(idx, { label: e.target.value })}
                placeholder="Label"
                style={inputStyle}
              />

              <input
                value={it.href}
                onChange={(e) => update(idx, { href: e.target.value })}
                placeholder="/admin/..."
                style={inputStyle}
              />

              {/* Group dropdown */}
              <select
                value={it.group}
                onChange={(e) => update(idx, { group: e.target.value as MenuGroup })}
                style={selectStyle}
                title="Menu section"
              >
                {GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              {/* Badge dropdown */}
              <select
                value={(it.badge || "") as Badge}
                onChange={(e) => update(idx, { badge: e.target.value as Badge })}
                style={selectStyle}
                title="Badge"
              >
                {BADGES.map((b) => (
                  <option key={b} value={b}>
                    {b || "—"}
                  </option>
                ))}
              </select>

              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  style={{ ...miniBtn, opacity: idx === 0 ? 0.5 : 1 }}
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  style={{ ...miniBtn, opacity: idx === items.length - 1 ? 0.5 : 1 }}
                  title="Move down"
                >
                  ↓
                </button>
                <button onClick={() => remove(idx)} style={dangerBtn} title="Remove">
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="ui-card" style={{ padding: 14 }}>
        <div style={{ fontWeight: 950, color: "var(--foreground)", fontSize: 14 }}>Preview by section</div>
        <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
          {GROUPS.map((g) => {
            const list = groupedPreview.get(g) || [];
            return (
              <div
                key={g}
                className="ui-card"
                style={{
                  padding: 12,
                  borderRadius: 14,
                  border: "1px dashed var(--border)",
                  background: "color-mix(in srgb, var(--surface) 85%, transparent 15%)",
                }}
              >
                <div style={{ fontWeight: 950, color: "var(--foreground)", fontSize: 12 }}>{g}</div>
                {list.length === 0 ? (
                  <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 13 }}>No items</div>
                ) : (
                  <ul
                    style={{
                      marginTop: 8,
                      marginBottom: 0,
                      paddingLeft: 18,
                      color: "var(--muted)",
                      fontSize: 13,
                      lineHeight: 1.8,
                    }}
                  >
                    {list.map((x, i) => (
                      <li key={`${x.href}-${i}`}>
                        <span style={{ color: "var(--foreground)", fontWeight: 900 }}>{x.label}</span>{" "}
                        <span style={{ opacity: 0.8 }}>→</span> <span>{x.href}</span>
                        {x.badge ? (
                          <span
                            style={{
                              marginLeft: 8,
                              fontWeight: 900,
                              color: "var(--foreground)",
                              opacity: 0.9,
                            }}
                          >
                            [{x.badge}]
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function normalizeMenuItem(x: any): MenuItem | null {
  const label = String(x?.label || "").trim();
  const href = String(x?.href || "").trim();
  const groupRaw = String(x?.group || "Dashboard").trim();
  const badgeRaw = String(x?.badge || "").trim();

  if (!label || !href) return null;

  const group = (GROUPS.includes(groupRaw as any) ? groupRaw : "Dashboard") as MenuGroup;
  const badge = (BADGES.includes(badgeRaw as any) ? badgeRaw : "") as Badge;

  return { label, href, group, badge };
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--foreground)",
  width: "100%",
  outline: "none",
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  cursor: "pointer",
  appearance: "none",
  WebkitAppearance: "none",
  MozAppearance: "none",
};

const btnStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--foreground)",
  fontWeight: 950,
  cursor: "pointer",
  userSelect: "none",
};

const addBtn: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px dashed var(--border)",
  background: "color-mix(in srgb, var(--surface) 80%, transparent 20%)",
  color: "var(--foreground)",
  fontWeight: 950,
  cursor: "pointer",
  userSelect: "none",
};

const dangerBtn: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid rgba(239,68,68,0.35)",
  background: "rgba(239,68,68,0.12)",
  color: "var(--foreground)",
  fontWeight: 950,
  cursor: "pointer",
  userSelect: "none",
};

const miniBtn: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--foreground)",
  fontWeight: 950,
  cursor: "pointer",
  userSelect: "none",
};
