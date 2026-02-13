"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  WorkflowLink,
  copyToClipboard,
  downloadJson,
  loadDraft,
  saveDraft,
  uid,
} from '@/lib/workflow/draft';

function insertFirstOccurrence(
  text: string,
  anchor: string,
  replacement: (matched: string) => string
): { nextText: string; inserted: boolean } {
  const a = anchor.trim();
  if (!a) return { nextText: text, inserted: false };

  const idx = text.toLowerCase().indexOf(a.toLowerCase());
  if (idx === -1) return { nextText: text, inserted: false };

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + a.length);
  const after = text.slice(idx + a.length);

  return { nextText: before + replacement(match) + after, inserted: true };
}

export default function LinkManager({ userId: _userId }: { userId?: string }) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [links, setLinks] = useState<WorkflowLink[]>([]);

  const [anchor, setAnchor] = useState("");
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const d = loadDraft();
    setTitle(d.title || "");
    setText(d.linkedText || d.text || "");
    setLinks(d.links || []);
  }, []);

  const hasText = !!text.trim();

  const save = () => {
    saveDraft({ title, text, linkedText: text, links });
    setStatus("Saved.");
    setTimeout(() => setStatus(""), 1500);
  };

  const exportDraft = () => {
    const d = saveDraft({ title, text, linkedText: text, links });
    downloadJson("anm-workflow-draft.json", d);
    setStatus("Exported.");
    setTimeout(() => setStatus(""), 1500);
  };

  const importDraftFile = async (file: File | null) => {
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const nextTitle = String(parsed?.title ?? "");
      const nextText = String(parsed?.linkedText ?? parsed?.text ?? "");
      const nextLinks = Array.isArray(parsed?.links) ? (parsed.links as WorkflowLink[]) : [];
      setTitle(nextTitle);
      setText(nextText);
      setLinks(nextLinks);
      saveDraft({ title: nextTitle, text: nextText, linkedText: nextText, links: nextLinks });
      setStatus("Imported.");
      setTimeout(() => setStatus(""), 1500);
    } catch (e: any) {
      setStatus(e?.message || "Import failed.");
    }
  };

  const addLink = () => {
    if (!url.trim()) {
      setStatus("URL is required.");
      return;
    }
    if (!anchor.trim()) {
      setStatus("Anchor text is required.");
      return;
    }

    const cleanUrl = url.trim();
    const link: WorkflowLink = { id: uid("link"), anchor: anchor.trim(), url: cleanUrl, label: label.trim() || undefined };

    const replacement = (matched: string) => `[${matched}](${cleanUrl})`;
    const res = insertFirstOccurrence(text, anchor, replacement);

    let nextText = res.nextText;
    if (!res.inserted) {
      const display = label.trim() || anchor.trim();
      nextText = `${text.trim()}\n\n[${display}](${cleanUrl})\n`;
    }

    setText(nextText);
    setLinks((prev) => [link, ...prev]);
    setAnchor("");
    setUrl("");
    setLabel("");
    setStatus(res.inserted ? "Link attached." : "Anchor not found — link appended.");
  };

  const removeLink = (id: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const nextTiming = async () => {
    const d = saveDraft({ title, text, linkedText: text, links });
    if (d.text?.trim()) await copyToClipboard(d.text);
    router.push("/admin/workflow/timing");
  };

  const card: React.CSSProperties = {
    background: "#fff",
    border: "1px solid var(--border)",
    borderRadius: 16,
    padding: 16,
    boxShadow: "var(--shadow)",
  };

  const btn: React.CSSProperties = {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "#fff",
    fontWeight: 900,
    cursor: "pointer",
  };

  const primaryBtn: React.CSSProperties = {
    ...btn,
    border: "none",
    background: "#0f172a",
    color: "#fff",
  };

  const previewCount = useMemo(() => Math.min(text.length, 200), [text.length]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 14, alignItems: "start" }}>
      <div style={card}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: "0 0 8px" }}>Link Manager</h2>
            <p style={{ marginTop: 0, color: "var(--muted)" }}>
              Attach links directly into your text (markdown). Next step: Scheduling.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={save} style={btn}>Save</button>
            <button onClick={exportDraft} style={btn}>Export</button>
            <label style={{ ...btn, display: "inline-flex", alignItems: "center", gap: 8 }}>
              Import
              <input
                type="file"
                accept="application/json"
                onChange={(e) => importDraftFile(e.target.files?.[0] ?? null)}
                style={{ display: "none" }}
              />
            </label>
            <button onClick={nextTiming} style={primaryBtn} disabled={!hasText}>
              Next: Timing →
            </button>
          </div>
        </div>

        {status ? <div style={{ marginTop: 10, fontWeight: 900 }}>{status}</div> : null}

        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <div style={labelStyle}>Anchor (text to link)</div>
            <input
              value={anchor}
              onChange={(e) => setAnchor(e.target.value)}
              placeholder="e.g. ANM Labs"
              style={inputStyle}
            />
          </div>
          <div>
            <div style={labelStyle}>URL</div>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={labelStyle}>Label (optional)</div>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Visible text if anchor not found"
              style={inputStyle}
            />
          </div>
          <button onClick={addLink} style={primaryBtn}>Attach Link</button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          placeholder="Your post text…"
          style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)", marginTop: 12 }}
        />

        <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>
          Preview: {previewCount} chars shown · Total: {text.length}
        </div>

        {links.length ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontWeight: 950 }}>Attached links</div>
            <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
              {links.map((l) => (
                <div key={l.id} style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 10, display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 900, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.anchor}</div>
                    <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.url}</div>
                  </div>
                  <button onClick={() => removeLink(l.id)} style={btn}>Remove</button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <aside style={{ ...card, alignSelf: "start" }}>
        <h3 style={{ margin: "0 0 6px" }}>Draft Snapshot</h3>
        <p style={{ marginTop: 0, color: "var(--muted)", fontSize: 13 }}>
          Title: <span style={{ color: "var(--fg)", fontWeight: 900 }}>{title || "-"}</span>
        </p>

        <div style={{ marginTop: 10, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)" }}>
          <div style={{ fontWeight: 950 }}>What this does</div>
          <ul style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 13, lineHeight: 1.55 }}>
            <li>Finds the first match of your anchor and wraps it as a markdown link.</li>
            <li>If not found, appends the link at the end of the text.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 900,
  color: "var(--muted)",
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid var(--border)",
};
