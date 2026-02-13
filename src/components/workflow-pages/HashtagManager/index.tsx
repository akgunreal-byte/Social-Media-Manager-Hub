"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { aiHashtags } from '@/lib/ai/aiClient';
import {
  WorkflowPlatform,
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

export default function HashtagManager({ userId }: { userId?: string }) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [platform, setPlatform] = useState<WorkflowPlatform>("instagram");
  const [count, setCount] = useState<number>(12);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const d = loadDraft();
    setTitle(d.title || "");
    const t = d.linkedText || d.text || "";
    setText(t);
    if (d.hashtags?.platform) setPlatform(d.hashtags.platform);
    if (typeof d.hashtags?.count === "number") setCount(d.hashtags.count);
    if (Array.isArray(d.hashtags?.tags)) setHashtags(d.hashtags.tags);
  }, []);

  const hasText = !!text.trim();

  const save = () => {
    saveDraft({ title, text, hashtags: { platform, count, tags: hashtags, generatedAt: Date.now() } });
    setStatus("Saved.");
    setTimeout(() => setStatus(""), 1500);
  };

  const exportDraft = () => {
    const d = saveDraft({ title, text, hashtags: { platform, count, tags: hashtags, generatedAt: Date.now() } });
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
      const nextTags = Array.isArray(parsed?.hashtags?.tags) ? (parsed.hashtags.tags as string[]) : [];
      const nextPlatform = (parsed?.hashtags?.platform as WorkflowPlatform) || "instagram";
      const nextCount = typeof parsed?.hashtags?.count === "number" ? parsed.hashtags.count : 12;

      setTitle(nextTitle);
      setText(nextText);
      setPlatform(nextPlatform);
      setCount(nextCount);
      setHashtags(nextTags);

      saveDraft({
        title: nextTitle,
        text: nextText,
        hashtags: { platform: nextPlatform, count: nextCount, tags: nextTags, generatedAt: Date.now() },
      });

      setStatus("Imported.");
      setTimeout(() => setStatus(""), 1500);
    } catch (e: any) {
      setStatus(e?.message ?? "Import failed");
    }
  };

  const run = async () => {
    if (!hasText) return setStatus("Add some text first.");

    try {
      setStatus("Generating…");
      const out = await aiHashtags({ text, platform, count, userId });
      setHashtags(out.hashtags || []);
      saveDraft({
        title,
        text,
        hashtags: {
          platform,
          count,
          tags: out.hashtags || [],
          generatedAt: Date.now(),
        },
      });
      setStatus("Done.");
    } catch (e: any) {
      setStatus(e?.message ?? "Failed");
    }
  };

  const nextLinks = async () => {
    const d = saveDraft({ title, text, hashtags: { platform, count, tags: hashtags, generatedAt: Date.now() } });
    if (d.text?.trim()) await copyToClipboard(d.text);
    router.push("/admin/workflow/links");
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

  const hashtagString = useMemo(() => hashtags.join(" "), [hashtags]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 14, alignItems: "start" }}>
      <div style={card}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: "0 0 8px" }}>Hashtag Manager</h2>
            <p style={{ marginTop: 0, color: "var(--muted)" }}>
              Text is carried from the previous step. Choose a platform and generate hashtags.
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
            <button onClick={nextLinks} style={primaryBtn} disabled={!hasText}>
              Next: Links →
            </button>
          </div>
        </div>

        {status ? <div style={{ marginTop: 10, fontWeight: 900 }}>{status}</div> : null}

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

          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value || 12))))}
            style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)", width: 110 }}
            title="Hashtag count"
          />

          <button onClick={run} style={primaryBtn} disabled={!hasText}>
            Generate
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder="Paste content…"
          style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)", marginTop: 10 }}
        />

        {hashtags.length ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontWeight: 950 }}>Hashtags</div>
            <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
              {hashtags.map((h) => (
                <span
                  key={h}
                  style={{ padding: "6px 10px", borderRadius: 999, border: "1px solid rgba(59,130,246,.25)", background: "rgba(59,130,246,.10)", fontWeight: 800, fontSize: 12 }}
                >
                  {h}
                </span>
              ))}
            </div>

            <div style={{ marginTop: 12, color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>
              Preview string:
              <div style={{ marginTop: 6, padding: 10, borderRadius: 12, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)", wordBreak: "break-word" }}>
                {hashtagString}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <aside style={{ ...card, alignSelf: "start" }}>
        <h3 style={{ margin: "0 0 6px" }}>Note</h3>
        <p style={{ marginTop: 0, color: "var(--muted)", fontSize: 13 }}>
          We'll append hashtags automatically during Publishing. You can still edit text in later steps.
        </p>

        <div style={{ marginTop: 10, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)" }}>
          <div style={{ fontWeight: 950 }}>Loaded title</div>
          <div style={{ marginTop: 6, color: "var(--muted)", fontWeight: 800 }}>{title || "-"}</div>
        </div>
      </aside>
    </div>
  );
}
