"use client";

import React, { useEffect, useMemo, useState } from "react";
import { auth } from '@/lib/firebase/firebase-config';
import {
  WorkflowPlatform,
  WorkflowMediaItem,
  WorkflowScheduleItem,
  copyToClipboard,
  downloadJson,
  loadDraft,
  saveDraft,
} from '@/lib/workflow/draft';

const PLATFORMS: { value: WorkflowPlatform; label: string }[] = [
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "x", label: "X (Twitter)" },
  { value: "youtube", label: "YouTube" },
  { value: "blog", label: "Blog" },
];

function joinHashtags(tags: string[]) {
  return tags
    .map((t) => t.trim())
    .filter(Boolean)
    .join(" ");
}

function formatForPlatform(platform: WorkflowPlatform, baseText: string, hashtags: string[]) {
  const clean = (baseText ?? "").trim();
  const tagStr = joinHashtags(hashtags);

  let out = clean;
  let warning = "";

  if (platform === "linkedin") {
    out = clean;
    if (tagStr) out = `${out}\n\n${tagStr}`;
  } else if (platform === "instagram") {
    out = clean;
    if (tagStr) out = `${out}\n\n.\n\n${tagStr}`;
  } else if (platform === "facebook") {
    out = clean;
    if (tagStr) out = `${out}\n\n${tagStr}`;
  } else if (platform === "x") {
    // Basic 280-char fit
    const max = 280;
    const base = clean;
    const tags = tagStr ? ` ${tagStr}` : "";

    // Try to keep some text + tags, then cut if needed
    let candidate = `${base}${tags}`.trim();
    if (candidate.length > max) {
      const roomForText = Math.max(0, max - (tags.length + 1));
      const clipped = roomForText > 1 ? base.slice(0, Math.max(0, roomForText - 1)).trimEnd() + "…" : "";
      candidate = `${clipped}${tags}`.trim();
      if (candidate.length > max) {
        // Still too long; clip tags too
        candidate = candidate.slice(0, max - 1).trimEnd() + "…";
      }
      warning = "X (Twitter) has a 280 character limit. The preview was trimmed to fit.";
    }
    out = candidate;
  } else if (platform === "youtube") {
    out = clean;
    if (tagStr) out = `${out}\n\n${tagStr}`;
  } else {
    // blog
    out = clean;
    if (tagStr) out = `${out}\n\n${tagStr}`;
  }

  return { out, warning };
}

export default function PublishingManager({ userId: _userId }: { userId?: string }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [platform, setPlatform] = useState<WorkflowPlatform>("instagram");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [media, setMedia] = useState<WorkflowMediaItem[]>([]);
  const [schedules, setSchedules] = useState<WorkflowScheduleItem[]>([]);
  const [status, setStatus] = useState("");

  // LinkedIn destination
  const [liTarget, setLiTarget] = useState<"person" | "page">("person");
  const [liPages, setLiPages] = useState<{ id: string; name: string; vanityName?: string | null }[]>([]);
  const [liPageId, setLiPageId] = useState<string>("");

  useEffect(() => {
    const d = loadDraft();
    setTitle(d.title || "");
    setText(d.linkedText || d.text || "");
    setPlatform(d.hashtags?.platform || "instagram");
    setHashtags(d.hashtags?.tags || []);
    setMedia(d.media || []);
    setSchedules(d.schedules || []);
  }, []);

  const preview = useMemo(() => formatForPlatform(platform, text, hashtags), [platform, text, hashtags]);

  const save = () => {
    saveDraft({ title, text, linkedText: text, media, schedules, hashtags: { platform, count: hashtags.length || 0, tags: hashtags, generatedAt: Date.now() } });
    setStatus("Saved.");
    setTimeout(() => setStatus(""), 1500);
  };

  const exportDraft = () => {
    const d = saveDraft({ title, text, linkedText: text, media, schedules, hashtags: { platform, count: hashtags.length || 0, tags: hashtags, generatedAt: Date.now() } });
    downloadJson("anm-workflow-draft.json", d);
    setStatus("Exported.");
    setTimeout(() => setStatus(""), 1500);
  };

  const copyPost = async () => {
    const ok = await copyToClipboard(preview.out);
    setStatus(ok ? "Copied." : "Copy failed.");
    setTimeout(() => setStatus(""), 1500);
  };

  // LinkedIn connect flow
  const ensureLinkedInConnected = async () => {
    const u = auth.currentUser;
    if (!u) throw new Error("You are not signed in.");
    const token = await u.getIdToken();

    // 1) Check status
    const statusRes = await fetch("/api/linkedin/status", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    const statusJson = await statusRes.json().catch(() => ({}));
    if (statusRes.ok && statusJson?.connected) return true;

    // 2) Start OAuth (returns { url })
    const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
    const startRes = await fetch(`/api/connect/linkedin/start?returnTo=${returnTo}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    const startJson = await startRes.json().catch(() => ({}));
    if (!startRes.ok || !startJson?.url) {
      throw new Error(startJson?.error || "Could not start LinkedIn connect");
    }

    window.location.href = startJson.url;
    return false; // redirecting
  };

  const loadLinkedInPages = async () => {
    const u = auth.currentUser;
    if (!u) throw new Error("You are not signed in.");
    const token = await u.getIdToken();

    setStatus("Loading LinkedIn Pages…");
    const res = await fetch("/api/linkedin/pages", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j?.ok) {
      const hint = j?.details?.hint;
      throw new Error(hint || j?.error || "Could not load LinkedIn Pages");
    }
    const pages = Array.isArray(j.pages) ? j.pages : [];
    setLiPages(pages);
    // Auto-select the first page if none selected
    if (!liPageId && pages.length) setLiPageId(String(pages[0].id || ""));

    setStatus(pages.length ? `Loaded ${pages.length} page(s).` : "No administrated Pages found.");
    setTimeout(() => setStatus(""), 1800);
  };

  const publish = async () => {
    const finalText = preview.out.trim();
    if (!finalText) return;

    // LinkedIn: try direct API publish (requires a connected account)
    if (platform === "linkedin") {
      try {
        const ok = await ensureLinkedInConnected();
        if (!ok) return; // redirecting to LinkedIn OAuth

        // If user chose Page destination, load pages if needed.
        if (liTarget === "page" && liPages.length === 0) {
          await loadLinkedInPages();
        }

        const u = auth.currentUser;
        if (!u) throw new Error("You are not signed in.");
        const token = await u.getIdToken();

        const endpoint = liTarget === "page" ? "/api/publish/linkedin/page" : "/api/publish/linkedin/person";
        const payload =
          liTarget === "page"
            ? { text: finalText, organizationId: liPageId }
            : { text: finalText };

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const j = await res.json().catch(() => ({}));
        if (!res.ok || !j?.ok) throw new Error(j?.error || "LinkedIn publish failed");

        setStatus(liTarget === "page" ? "Published to LinkedIn Page ✅" : "Published to LinkedIn Personal Feed ✅");
        setTimeout(() => setStatus(""), 2000);
        return;
      } catch (e: any) {
        // Fall back to copy flow
        setStatus(String(e?.message || "LinkedIn publish failed") + " — copied text instead.");
        await copyPost();
        setTimeout(() => setStatus(""), 2500);
        return;
      }
    }

    // Other platforms: copy-based workflow
    await copyPost();
    setStatus("Ready to publish — post text copied.");
    setTimeout(() => setStatus(""), 2000);
  };

  const card: React.CSSProperties = {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 16,
    padding: 16,
    boxShadow: "var(--shadow)",
  };

  const btn: React.CSSProperties = {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "var(--surface)",
    color: "var(--foreground)",
    fontWeight: 900,
    cursor: "pointer",
  };

  const primaryBtn: React.CSSProperties = {
    ...btn,
    border: "none",
    background: "var(--primary)",
    color: "#fff",
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 14, alignItems: "start" }}>
      <div style={card}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: "0 0 8px" }}>Publishing Manager</h2>
            <p style={{ marginTop: 0, color: "var(--muted)" }}>
              Finalize your content. Choose a platform — we'll format the post and append hashtags automatically.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button style={btn} onClick={save}>Save</button>
            <button style={btn} onClick={exportDraft}>Export</button>
            <button style={btn} onClick={copyPost}>Copy</button>
            <button style={primaryBtn} onClick={publish} disabled={!text.trim()}>
              Publish
            </button>
          </div>
        </div>

        {status ? <div style={{ marginTop: 10, fontWeight: 900 }}>{status}</div> : null}
        {preview.warning ? (
          <div style={{ marginTop: 10, padding: 12, borderRadius: 14, border: "1px solid rgba(245,158,11,.35)", background: "rgba(245,158,11,.10)", fontWeight: 900 }}>
            {preview.warning}
          </div>
        ) : null}

        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as WorkflowPlatform)}
            style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)", minWidth: 200 }}
          >
            {PLATFORMS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          {platform === "linkedin" ? (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <select
                value={liTarget}
                onChange={async (e) => {
                  const next = e.target.value as any;
                  setLiTarget(next);
                  if (next === "page") {
                    // Best-effort: load page list when user switches to Page
                    try {
                      const ok = await ensureLinkedInConnected();
                      if (ok) await loadLinkedInPages();
                    } catch {
                      // ignore (user may not be connected yet)
                    }
                  }
                }}
                style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)", minWidth: 200 }}
              >
                <option value="person">Personal feed</option>
                <option value="page">Page (Company)</option>
              </select>

              {liTarget === "page" ? (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <select
                    value={liPageId}
                    onChange={(e) => setLiPageId(e.target.value)}
                    style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)", minWidth: 200 }}
                  >
                    {liPages.length ? null : <option value="">(Load your pages…)</option>}
                    {liPages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}{p.vanityName ? ` (@${p.vanityName})` : ""}
                      </option>
                    ))}
                  </select>

                  <button
                    style={btn}
                    onClick={async () => {
                      try {
                        const ok = await ensureLinkedInConnected();
                        if (ok) await loadLinkedInPages();
                      } catch (e: any) {
                        setStatus(String(e?.message || "Could not load pages"));
                        setTimeout(() => setStatus(""), 2500);
                      }
                    }}
                  >
                    Load pages
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800, alignSelf: "center" }}>
            Hashtags: {hashtags.length ? hashtags.length : 0}
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder="Final post text…"
          style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)", marginTop: 10 }}
        />

        <div style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 950 }}>Preview</div>
          <div style={{ marginTop: 8, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "var(--surface2)", whiteSpace: "pre-wrap" }}>
            {preview.out || "—"}
          </div>
        </div>
      </div>

      <aside style={{ ...card, alignSelf: "start" }}>
        <h3 style={{ margin: "0 0 6px" }}>Overview</h3>

        <div style={{ marginTop: 10, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)" }}>
          <div style={{ fontWeight: 950 }}>Title</div>
          <div style={{ marginTop: 6, color: "var(--muted)", fontWeight: 800 }}>{title || "-"}</div>
        </div>

        <div style={{ marginTop: 12, padding: 12, borderRadius: 14, border: "1px solid var(--border)" }}>
          <div style={{ fontWeight: 950 }}>Media plan</div>
          {media.length ? (
            <ul style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 13, lineHeight: 1.55 }}>
              {media.slice(0, 6).map((m) => (
                <li key={m.id}>
                  {m.name} — {m.platform} / {m.position}
                </li>
              ))}
              {media.length > 6 ? <li>+{media.length - 6} more</li> : null}
            </ul>
          ) : (
            <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13 }}>No media attached.</div>
          )}
        </div>

        <div style={{ marginTop: 12, padding: 12, borderRadius: 14, border: "1px solid var(--border)" }}>
          <div style={{ fontWeight: 950 }}>Schedule</div>
          {schedules.length ? (
            <ul style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 13, lineHeight: 1.55 }}>
              {schedules.slice(0, 6).map((s) => (
                <li key={s.id}>
                  {s.date} {s.time} — {s.platform}
                </li>
              ))}
              {schedules.length > 6 ? <li>+{schedules.length - 6} more</li> : null}
            </ul>
          ) : (
            <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13 }}>No schedule yet.</div>
          )}
        </div>

        <div style={{ marginTop: 12, color: "var(--muted)", fontSize: 12 }}>
          Next step (later): connect real platform APIs (Meta / LinkedIn / etc.). For now you can copy & paste.
        </div>
      </aside>
    </div>
  );
}
