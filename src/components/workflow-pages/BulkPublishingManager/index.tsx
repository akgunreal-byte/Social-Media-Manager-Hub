"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

import { useAuthContext } from '@/contexts/AuthContext';
import { loadDraft } from '@/lib/workflow/draft';

type LiTarget = "person" | "page";

type DraftScheduleItem = {
  id?: string;
  platform?: string;
  when?: string;
  text?: string;
  title?: string;
};

type LiPage = { id: string; name: string };

function friendlyError(e: any) {
  const msg = (e?.message ?? e?.toString?.() ?? "").toString();
  if (/Missing or insufficient permissions|permission-denied/i.test(msg)) return "Permission denied.";
  if (/failed to fetch|network/i.test(msg)) return "Network issue. Please check your connection.";
  return msg || "Something went wrong.";
}

async function ensureLinkedInConnected(returnTo: string) {
  const statusRes = await fetch("/api/linkedin/status", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  const status = await statusRes.json().catch(() => ({}));
  if (status?.connected) return true;

  const startRes = await fetch(`/api/connect/linkedin/start?returnTo=${encodeURIComponent(returnTo)}`, {
    method: "GET",
  });
  const start = await startRes.json().catch(() => ({}));
  if (start?.url) {
    window.location.href = start.url;
    return false;
  }
  throw new Error("Could not start LinkedIn connection.");
}

export default function BulkPublishingManager() {
  const { user } = useAuthContext();
  const pathname = usePathname();

  const [items, setItems] = useState<DraftScheduleItem[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const pushLog = (m: string) => setLogs((p) => [m, ...p].slice(0, 8));

  const [platform, setPlatform] = useState<"linkedin" | "all">("linkedin");
  const [liTarget, setLiTarget] = useState<LiTarget>("page");
  const [liPages, setLiPages] = useState<LiPage[]>([]);
  const [liPageId, setLiPageId] = useState<string>("");

  const [running, setRunning] = useState(false);
  const [cursor, setCursor] = useState<number>(-1);

  useEffect(() => {
    try {
      const d = loadDraft();
      const sched = (d as any)?.schedules as DraftScheduleItem[] | undefined;
      setItems(Array.isArray(sched) ? sched : []);
    } catch {
      setItems([]);
    }
  }, []);

  const filtered = useMemo(() => {
    const base = items.filter((x) => (x.text || "").trim().length > 0);
    if (platform === "all") return base;
    return base.filter((x) => (x.platform || "").toLowerCase() === "linkedin");
  }, [items, platform]);

  const canRun = !!user?.uid && filtered.length > 0 && !running;

  const loadLiPages = async () => {
    const res = await fetch("/api/linkedin/pages", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json().catch(() => ({}));
    const pages: LiPage[] = Array.isArray(data?.pages) ? data.pages : [];
    setLiPages(pages);
    if (!liPageId && pages[0]?.id) setLiPageId(pages[0].id);
  };

  useEffect(() => {
    // Preload pages when targeting a page.
    if (liTarget !== "page") return;
    loadLiPages().catch(() => void 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liTarget]);

  const bulkPublish = async () => {
    if (!canRun) return;

    setRunning(true);
    setCursor(-1);
    pushLog(`Starting bulk publish (${filtered.length} item(s))…`);

    try {
      const ok = await ensureLinkedInConnected(pathname || "/admin/workflow/bulk-publishing");
      if (!ok) return; // redirected to LinkedIn

      if (liTarget === "page" && !liPageId) {
        throw new Error("Please select a LinkedIn Page.");
      }

      for (let i = 0; i < filtered.length; i++) {
        setCursor(i);
        const it = filtered[i];
        const text = (it.text || "").trim();
        if (!text) continue;

        const endpoint = liTarget === "page" ? "/api/publish/linkedin/page" : "/api/publish/linkedin/person";
        const body: any = { text, visibility: "PUBLIC" };
        if (liTarget === "page") body.pageId = liPageId;

        pushLog(`Publishing ${i + 1}/${filtered.length}…`);
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error || `Failed at item ${i + 1}.`);
        }
      }

      pushLog("Bulk publish finished ✅");
    } catch (e: any) {
      pushLog(friendlyError(e));
    } finally {
      setCursor(-1);
      setRunning(false);
    }
  };

  return (
    <div className="ui-card glove-60s" style={{ padding: 16 }}>
      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: 0, fontWeight: 950 }}>Bulk Publishing</h2>
            <div className="ui-muted" style={{ fontWeight: 800, marginTop: 4 }}>
              Publish many scheduled items at once. No design changes — just faster workflow.
            </div>
          </div>
          <button
            type="button"
            className="ui-btn ui-btn-primary"
            disabled={!canRun}
            onClick={bulkPublish}
            title={!user?.uid ? "Sign in first" : filtered.length === 0 ? "No items" : "Run bulk publish"}
          >
            {running ? "Publishing…" : `Publish ${filtered.length} item(s)`}
          </button>
        </div>

        <div className="ui-card" style={{ padding: 12 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span className="ui-muted" style={{ fontWeight: 900, fontSize: 12 }}>Source</span>
              <select
                className="ui-input"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as any)}
                disabled={running}
              >
                <option value="linkedin">Only LinkedIn schedules</option>
                <option value="all">All schedules (best-effort)</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span className="ui-muted" style={{ fontWeight: 900, fontSize: 12 }}>LinkedIn Target</span>
              <select
                className="ui-input"
                value={liTarget}
                onChange={(e) => setLiTarget(e.target.value as LiTarget)}
                disabled={running}
              >
                <option value="page">Company Page</option>
                <option value="person">Personal Feed</option>
              </select>
            </label>

            {liTarget === "page" && (
              <label style={{ display: "grid", gap: 6, minWidth: 260, flex: 1 }}>
                <span className="ui-muted" style={{ fontWeight: 900, fontSize: 12 }}>Page</span>
                <select
                  className="ui-input"
                  value={liPageId}
                  onChange={(e) => setLiPageId(e.target.value)}
                  disabled={running}
                >
                  <option value="">Select a page…</option>
                  {liPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>

        <div className="ui-card" style={{ padding: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <div style={{ fontWeight: 950 }}>Items</div>
            <div className="ui-muted" style={{ fontWeight: 900, fontSize: 12 }}>
              Tip: Use Timing Manager to generate schedules, then come here.
            </div>
          </div>
          <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
            {filtered.length === 0 ? (
              <div className="ui-muted" style={{ fontWeight: 800 }}>No eligible schedule items found in your draft.</div>
            ) : (
              filtered.map((it, i) => (
                <div
                  key={it.id || `${i}`}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    padding: 10,
                    background: i === cursor ? "rgba(59,130,246,0.12)" : "rgba(255,255,255,0.04)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <div style={{ fontWeight: 900 }}>
                      {it.title || "(Untitled)"} <span className="ui-muted">• {(it.platform || "-").toUpperCase()}</span>
                    </div>
                    <div className="ui-muted" style={{ fontWeight: 900, fontSize: 12 }}>
                      {it.when || ""}
                    </div>
                  </div>
                  <div className="ui-muted" style={{ marginTop: 6, fontSize: 12, fontWeight: 800, whiteSpace: "pre-wrap" }}>
                    {(it.text || "").slice(0, 220)}{(it.text || "").length > 220 ? "…" : ""}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="ui-card" style={{ padding: 12 }}>
          <div style={{ fontWeight: 950, marginBottom: 8 }}>Activity</div>
          <div style={{ display: "grid", gap: 8 }}>
            {logs.length === 0 ? (
              <div className="ui-muted" style={{ fontWeight: 800 }}>No activity yet.</div>
            ) : (
              logs.map((l, idx) => (
                <div
                  key={`${l}-${idx}`}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "rgba(59,130,246,0.10)",
                    fontWeight: 800,
                  }}
                >
                  {l}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
