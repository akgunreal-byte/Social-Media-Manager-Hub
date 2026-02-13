"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  addDataToFirestore,
  fetchArticlesByUser,
  getOriginalTextFromChunks,
} from '@/lib/firebase/firestore';
import { aiRewrite, aiSummarize } from '@/lib/ai/aiClient';
import { serverTimestamp } from "firebase/firestore";
import { useAuthContext } from '@/contexts/AuthContext';
import { useRouter } from "next/navigation";
import { copyToClipboard, saveDraft } from '@/lib/workflow/draft';
import { canUseAI } from "@/lib/usage/aiLimits";
import { getUserUsage, incrementUsage } from "@/lib/usage/tierUsage";

/* ───────────────── helpers ───────────────── */

const MAX_CHARS = 10_000;

function splitTextIntoChunks(text: string, maxLength = 3000): string[] {
  const sentences = text.match(/[^.!?]+[.!?]?(\s|$)/g) || [];
  const chunks: string[] = [];
  let currentChunk = "";
  for (const sentence of sentences) {
    if ((currentChunk + sentence).length <= maxLength) currentChunk += sentence;
    else {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    }
  }
  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
}

type ArticleStatus = "saved" | "published";

type ArticleListItem = {
  groupId: string;
  title: string;
  status?: ArticleStatus;
  createdAt?: any; // Firestore Timestamp | string | Date
};

function toDateLabel(v: any): string {
  try {
    if (!v) return "-";
    if (typeof v === "string") {
      const d = new Date(v);
      if (!Number.isFinite(d.getTime())) return "-";
      return d.toISOString().slice(0, 10);
    }
    if (v?.toDate) {
      const d: Date = v.toDate();
      return d.toISOString().slice(0, 10);
    }
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return "-";
  } catch {
    return "-";
  }
}

/* ───────────────── AI options (kept) ───────────────── */

type SummaryPreset = "15" | "30" | "50";
const SUMMARY_PRESETS: { value: SummaryPreset; label: string; hint: string }[] = [
  { value: "15", label: "15%", hint: "Very short" },
  { value: "30", label: "30%", hint: "Balanced" },
  { value: "50", label: "50%", hint: "Half length" },
];

type Platform =
  | "seo-blog"
  | "linkedin"
  | "twitter"
  | "youtube-description"
  | "newsletter"
  | "press-release"
  | "facebook"
  | "blog";

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: "blog", label: "Blog" },
  { value: "seo-blog", label: "SEO Blog" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "Twitter / X" },
  { value: "youtube-description", label: "YouTube Description" },
  { value: "newsletter", label: "Newsletter" },
  { value: "press-release", label: "Press Release" },
  { value: "facebook", label: "Facebook" },
];

type RewriteMode =
  | "shorten"
  | "expand"
  | "clarify"
  | "fix-grammar"
  | "active-voice"
  | "bullet-points";

const MODES: { value: RewriteMode; label: string }[] = [
  { value: "clarify", label: "Clarify" },
  { value: "fix-grammar", label: "Fix grammar" },
  { value: "shorten", label: "Shorten" },
  { value: "expand", label: "Expand" },
  { value: "active-voice", label: "Active voice" },
  { value: "bullet-points", label: "Bullet points" },
];

type ToneStandard = "neutral" | "friendly" | "professional" | "formal" | "casual" | "simple";
type ToneBusiness = "marketing" | "sales" | "persuasive" | "polite" | "customer-support";
type Tone = ToneStandard | ToneBusiness;

const STANDARD_TONES: { value: ToneStandard; label: string }[] = [
  { value: "neutral", label: "Neutral" },
  { value: "friendly", label: "Friendly" },
  { value: "professional", label: "Professional" },
  { value: "formal", label: "Formal" },
  { value: "casual", label: "Casual" },
  { value: "simple", label: "Simple" },
];

const BUSINESS_TONES: { value: ToneBusiness; label: string }[] = [
  { value: "marketing", label: "Marketing" },
  { value: "sales", label: "Sales" },
  { value: "persuasive", label: "Persuasive" },
  { value: "polite", label: "Polite" },
  { value: "customer-support", label: "Customer support" },
];

type CreativeStyle = "humorous" | "storytelling" | "dramatic" | "inspirational";
const CREATIVE_STYLES: { value: CreativeStyle; label: string }[] = [
  { value: "storytelling", label: "Storytelling" },
  { value: "humorous", label: "Humorous" },
  { value: "dramatic", label: "Dramatic" },
  { value: "inspirational", label: "Inspirational" },
];

type Constraint =
  | "keep-facts"
  | "no-hallucination"
  | "keep-names"
  | "keep-dates"
  | "avoid-jargon"
  | "short-sentences"
  | "add-headings"
  | "add-cta";

const CONSTRAINTS: { key: Constraint; label: string }[] = [
  { key: "keep-facts", label: "Keep facts (don’t change meaning)" },
  { key: "no-hallucination", label: "No new claims (no hallucinations)" },
  { key: "keep-names", label: "Keep names unchanged" },
  { key: "keep-dates", label: "Keep dates/numbers unchanged" },
  { key: "avoid-jargon", label: "Avoid jargon" },
  { key: "short-sentences", label: "Short sentences" },
  { key: "add-headings", label: "Add headings" },
  { key: "add-cta", label: "Add a CTA (call-to-action)" },
];

/* ───────────────── Standard template styles (from Settings.tsx, adapted) ───────────────── */

const pageBg: React.CSSProperties = {
  borderRadius: 18,
  padding: 14,
  background: "rgba(37, 99, 235, 0.15)",
  border: "1px solid rgba(37, 99, 235, 0.25)",
};

const dotsBg: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
  opacity: 0.08,
  backgroundImage:
    "radial-gradient(circle at 12% 18%, rgba(37,99,235,7) 0 2px, transparent 3px)," +
    "radial-gradient(circle at 88% 28%, rgba(14,165,233,7) 0 2px, transparent 3px)," +
    "radial-gradient(circle at 22% 78%, rgba(37,99,235,7) 0 2px, transparent 3px)," +
    "radial-gradient(circle at 78% 82%, rgba(14,165,233,7) 0 2px, transparent 3px)",
};

const badge: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "6px 10px",
  borderRadius: 999,
  border: "1px solid var(--border)",
  background: "rgba(255,255,255,.85)",
  fontWeight: 900,
  fontSize: 12,
  color: "rgba(15,23,42,.85)",
};

const titleRow: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 10,
};

const styles = {
  page: {
    display: "grid",
    gridTemplateColumns: "1fr 380px",
    gap: 12,
    alignItems: "start",
  } as const,

  card: {
    border: "1px solid var(--border)",
    borderRadius: 16,
    background: "#fff",
    boxShadow: "var(--shadow)",
    position: "relative",
    overflow: "hidden",
  } as const,

  cardPad: { padding: 12 } as const,

  title: { margin: 0, fontWeight: 950, letterSpacing: 0.2, fontSize: 18 } as const,

  label: { fontSize: 12, color: "var(--muted)", marginBottom: 6, fontWeight: 800 } as const,

  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "#fff",
    outline: "none",
    color: "var(--fg)",
  } as const,

  textarea: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "#fff",
    outline: "none",
    resize: "vertical" as const,
    color: "var(--fg)",
  },

  btn: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "#fff",
    cursor: "pointer",
    fontWeight: 900,
    color: "var(--fg)",
  } as const,

  btnPrimary: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(37,99,235,.25)",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 950,
  } as const,

  btnGhost: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px dashed var(--border)",
    background: "transparent",
    cursor: "pointer",
    fontWeight: 900,
    opacity: 0.95,
  } as const,

  row: { display: "flex", gap: 8, alignItems: "center" } as const,
};

/* ───────────────── component ───────────────── */

export default function ArticleManager({ userId }: { userId?: string }) {
  const { user, loading } = useAuthContext();
  const router = useRouter();

  // ✅ Always prefer real Firebase UID
  const uid = user?.uid ?? userId;

  const goNextMedia = async () => {
    // Save current draft and copy text for the next step
    saveDraft({ title: title ?? "", text: text ?? "" });
    if (text?.trim()) {
      await copyToClipboard(text);
    }
    router.push("/admin/workflow/media");
  };

  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [filter, setFilter] = useState("");

  const [unsaved, setUnsaved] = useState(false);
  const [processing, setProcessing] = useState<null | "summarize" | "rewrite" | "saving">(null);

  const [saveStatus, setSaveStatus] = useState<ArticleStatus>("saved");

  const [logs, setLogs] = useState<string[]>([]);
const [userUsage, setUserUsage] = useState<any>(null);

  const pushLog = (msg: string) => {
    setLogs((prev) => {
      const next = [msg, ...prev.filter((x) => x !== msg)];
      return next.slice(0, 5);
    });
  };

  const tooLong = text.length > MAX_CHARS;

  /* AI state */
  const [summaryPreset, setSummaryPreset] = useState<SummaryPreset>("30");
  const [platform, setPlatform] = useState<Platform>("blog");
  const [mode, setMode] = useState<RewriteMode>("clarify");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [paceGroup, setPaceGroup] = useState<"standard" | "business">("standard");
  const [tone, setTone] = useState<Tone>("neutral");

  const [creativeStyle, setCreativeStyle] = useState<CreativeStyle>("storytelling");
  const [constraints, setConstraints] = useState<Constraint[]>([
    "keep-facts",
    "no-hallucination",
    "keep-names",
    "keep-dates",
  ]);

  const canSave = useMemo(
    () =>
      !!uid &&
      !!title.trim() &&
      !!text.trim() &&
      !tooLong &&
      unsaved &&
      !processing,
    [uid, title, text, tooLong, unsaved, processing]
  );

  const savedArticles = useMemo(
    () => articles.filter((a) => (a.status ?? "saved") === "saved" && (filter.trim() === "" || (a.title || "").toLowerCase().includes(filter.toLowerCase()))),
    [articles, filter]
  );
  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === "published" && (filter.trim() === "" || (a.title || "").toLowerCase().includes(filter.toLowerCase()))),
    [articles, filter]
  );

  const loadArticles = async () => {
    if (!uid) return setArticles([]);
    try {
      const list = await fetchArticlesByUser(uid);
      setArticles(list ?? []);
      pushLog("Articles refreshed.");
    } catch (e: any) {
      pushLog(e?.message || "Failed to load articles.");
    }
  };

 useEffect(() => {
  if (!loading) loadArticles();
  if (uid) getUserUsage(uid).then(setUserUsage);
}, [uid, filter, loading]);


  const handleSave = async () => {
    if (!canSave || !uid) return;

    try {
      setProcessing("saving");
      pushLog("Saving article…");

      const chunks = splitTextIntoChunks(text);
      const groupId =
        crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      await Promise.all(
        chunks.map((chunk, i) =>
          addDataToFirestore("articles", {
            uid,
            userId: uid,
            partNumber: i + 1,
            content: chunk,
            groupId,
            title: title.trim(),
            keywords: [],
            status: saveStatus,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        )
      );

      setUnsaved(false);
      pushLog("Saved.");
      loadArticles();
    } catch (e: any) {
      pushLog(e?.message || "Save failed (check permissions/rules).");
    } finally {
      setProcessing(null);
    }
  };

  const handleRecall = async (groupId: string, recalledTitle?: string) => {
    if (!uid) return;
  
    pushLog("Loading…");
  
    try {
      const recalled = await getOriginalTextFromChunks(groupId);
  
      setText(recalled.originalText || "");
      if (recalled.title) setTitle(recalled.title);
  
      setUnsaved(false);
      pushLog("Loaded.");
    } catch (e: any) {
      pushLog(e?.message || "Recall failed.");
    }
  };
  
  
  const aiAction = async (
    type: "summarize" | "rewrite",
    fn: () => Promise<void>
  ) => {
    if (!text.trim()) return pushLog("Please add text first.");
    if (!uid) return pushLog("Please login first.");
    if (tooLong) return pushLog(`Text is over ${MAX_CHARS.toLocaleString()} characters.`);
  
    if (!userUsage) return pushLog("Loading usage limits...");
  
    const usageType = type === "summarize" ? "summary" : type;
    const allowed = await canUseAI(userUsage, usageType);
  
    if (!allowed) {
      pushLog("Daily or monthly limit reached. Please upgrade.");
      return;
    }
  
    setProcessing(type);
    pushLog(`Processing ${type}…`);
  
    try {
      await fn();
      await incrementUsage(uid, type);
      setUnsaved(true);
      pushLog("Ready — save when you want.");
    } catch (e: any) {
      pushLog(e?.message || "AI action failed.");
    } finally {
      setProcessing(null);
    }
  };
  
  const toggleConstraint = (c: Constraint) => {
    setConstraints((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const clearAll = () => {
    setTitle("");
    setText("");
    setUnsaved(false);
    pushLog("Cleared.");
  };

  /* ───────────────── UI ───────────────── */

  return (
    <div style={pageBg}>
      <div style={styles.page}>
        {/* LEFT: Editor + Features */}
        <div style={{ display: "grid", gap: 12 }}>
          {/* Editor */}
          <section className="ui-card" style={{ ...styles.card }}>
            <div aria-hidden style={dotsBg} />
            <div style={{ ...styles.cardPad, position: "relative" }}>
              <div style={{ ...titleRow, alignItems: "flex-start" }}>
                <div style={{ display: "grid", gap: 8 }}>
                  <div style={titleRow}>
                    <h2 style={styles.title}>Article Manager</h2>
                    <div style={{ fontSize: 18, lineHeight: 1 }}>📝</div>
                  </div>

                  <div className="ui-muted" style={{ fontSize: 13, marginTop: -2 }}>
                    Dashboard &gt; Functions
                  </div>

                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <span style={badge}>🧩 Workflow</span>
                    <span style={badge}>🔒 Safe</span>
                    <span style={badge}>⚡ Fast</span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                  <button
                    style={styles.btn}
                    onClick={loadArticles}
                    disabled={!uid || !!processing}
                    title="Refresh lists"
                  >
                    Refresh
                  </button>

                  <button
                    style={styles.btnPrimary}
                    onClick={goNextMedia}
                    disabled={!!processing || !text.trim()}
                    title={
                      !text.trim()
                        ? "Add/paste article text first"
                        : "Save draft + copy text and continue to Media Manager"
                    }
                  >
                    Next: Media →
                  </button>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={styles.label}>Title</div>
                <input
                  value={title}
                  placeholder="Article Title"
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setUnsaved(true);
                  }}
                  style={styles.input}
                />
              </div>

              <div style={{ marginTop: 10 }}>
                <div style={styles.label}>Text Editor</div>
                <textarea
                  rows={12}
                  value={text}
                  placeholder="Paste your full article here…"
                  onChange={(e) => {
                    setText(e.target.value);
                    setUnsaved(true);
                  }}
                  style={{
                    ...styles.textarea,
                    borderColor: tooLong ? "crimson" : "var(--border)",
                  }}
                />
                <div className="ui-muted" style={{ marginTop: 8, fontSize: 12, fontWeight: 800 }}>
                  Limit: {MAX_CHARS.toLocaleString()} chars — current: {text.length}
                  {tooLong ? " (too long)" : ""}
                </div>

                <div style={{ ...styles.row, marginTop: 10 }}>
                  <select
                    value={saveStatus}
                    onChange={(e) => setSaveStatus(e.target.value as ArticleStatus)}
                    disabled={!!processing}
                    style={{ ...styles.input, width: 160, padding: "10px 12px" }}
                    title="Status when saving"
                  >
                    <option value="saved">Saved</option>
                    <option value="published">Published</option>
                  </select>

                  <button
                    style={{ ...styles.btnPrimary, flex: 1 }}
                    onClick={handleSave}
                    disabled={!canSave}
                    title={
                      !canSave
                        ? "Add title + text, make changes, and stop processing"
                        : "Save article"
                    }
                  >
                    Save
                  </button>

                  <button style={styles.btn} onClick={clearAll} disabled={!!processing}>
                    Clear
                  </button>
                </div>

                <div className="ui-muted" style={{ marginTop: 8, fontSize: 12, fontWeight: 800 }}>
                  {processing
                    ? `Processing: ${processing}…`
                    : unsaved
                    ? "Unsaved changes"
                    : "All changes saved"}
                </div>
              </div>
            </div>
          </section>

          {/* Features (same layout & logic, style template applied) */}
          <section className="ui-card" style={{
            ...styles.card,
            ...(uid ? {
              border: "1px solid rgba(37, 99, 235, 0.25)",
              background: "rgba(37, 99, 235, 0.05)",
            } : {}),
          }}>
            <div aria-hidden style={dotsBg} />
            <div style={{ ...styles.cardPad, position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 950, display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <span>Features</span>
                    <span aria-hidden style={{ opacity: 0.9 }}>✨</span>
                  </div>
                  <div className="ui-muted" style={{ fontSize: 13 }}>
                    Summarize and rewrite your article (advanced options under the toggle).
                  </div>
                </div>

                <button
                  style={{
                    ...styles.btnGhost,
                    background: "rgba(37, 99, 235, 0.1)",
                    border: "1px solid rgba(37, 99, 235, 0.25)",
                    color: "var(--fg)",
                  }}
                  onClick={() => setShowAdvanced((v) => !v)}
                  disabled={!!processing}
                  title="Show advanced options"
                >
                  {showAdvanced ? "Hide Advanced" : "Advanced"}
                </button>
              </div>

              {/* Summarize */}
              <div style={{ marginTop: 12, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "#fff" }}>
                <div style={{ fontWeight: 950, marginBottom: 8, display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span>Summarize</span>
                  <span aria-hidden>🧠</span>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {SUMMARY_PRESETS.map((p) => (
                    <label
                      key={p.value}
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "center",
                        border: "1px solid var(--border)",
                        borderRadius: 999,
                        padding: "8px 10px",
                        fontSize: 12,
                        cursor: processing ? "not-allowed" : "pointer",
                        opacity: processing ? 0.6 : 1,
                        background: summaryPreset === p.value ? "rgba(37,99,235,0.10)" : "#fff",
                        fontWeight: 800,
                      }}
                    >
                      <input
                        type="radio"
                        name="summaryPreset"
                        checked={summaryPreset === p.value}
                        onChange={() => setSummaryPreset(p.value)}
                        disabled={!!processing}
                      />
                      <span style={{ fontWeight: 900 }}>{p.label}</span>
                    </label>
                  ))}
                </div>

                <button
                  style={{ ...styles.btnPrimary, width: "100%", marginTop: 10 }}
                  disabled={!!processing}
                  onClick={() =>
                    aiAction("summarize", async () => {
                      const r = await aiSummarize({
                        text,
                        userId: uid,
                        preset: summaryPreset,
                      });
                      setText(r.result);
                    })
                  }
                >
                  Summarize text
                </button>
              </div>

              {/* Rewrite */}
              <div style={{ marginTop: 12, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "#fff" }}>
                <div style={{ fontWeight: 950, marginBottom: 8, display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span>Rewrite</span>
                  <span aria-hidden>✍️</span>
                </div>

                <div style={{ display: "grid", gap: 10 }}>
                  <div>
                    <div style={styles.label}>Platform</div>
                    <select
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as Platform)}
                      disabled={!!processing}
                      style={{ ...styles.input, padding: "10px 12px" }}
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div style={styles.label}>Mode</div>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value as RewriteMode)}
                      disabled={!!processing}
                      style={{ ...styles.input, padding: "10px 12px" }}
                    >
                      {MODES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {showAdvanced && (
                  <div style={{ marginTop: 12, display: "grid", gap: 12 }}>
                    <div style={{ padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "#fff" }}>
                      <div style={{ fontWeight: 950, marginBottom: 8, display: "flex", justifyContent: "space-between", gap: 10 }}>
                        <span>Tone / Pace</span>
                        <span aria-hidden>🎛️</span>
                      </div>

                      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                        <button
                          style={{
                            ...styles.btn,
                            flex: 1,
                            background: paceGroup === "standard" ? "rgba(37,99,235,0.10)" : "#fff",
                          }}
                          disabled={!!processing}
                          onClick={() => {
                            setPaceGroup("standard");
                            setTone("neutral");
                          }}
                        >
                          Standard
                        </button>

                        <button
                          style={{
                            ...styles.btn,
                            flex: 1,
                            background: paceGroup === "business" ? "rgba(37,99,235,0.10)" : "#fff",
                          }}
                          disabled={!!processing}
                          onClick={() => {
                            setPaceGroup("business");
                            setTone("marketing");
                          }}
                        >
                          Business
                        </button>
                      </div>

                      <select
                        value={tone}
                        onChange={(e) => setTone(e.target.value as Tone)}
                        disabled={!!processing}
                        style={{ ...styles.input, padding: "10px 12px" }}
                      >
                        {(paceGroup === "standard" ? STANDARD_TONES : BUSINESS_TONES).map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "#fff" }}>
                      <div style={{ fontWeight: 950, marginBottom: 8, display: "flex", justifyContent: "space-between", gap: 10 }}>
                        <span>Creative</span>
                        <span aria-hidden>🎨</span>
                      </div>

                      <div style={styles.label}>Style</div>
                      <select
                        value={creativeStyle}
                        onChange={(e) => setCreativeStyle(e.target.value as CreativeStyle)}
                        disabled={!!processing}
                        style={{ ...styles.input, padding: "10px 12px" }}
                      >
                        {CREATIVE_STYLES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>

                      <div style={{ ...styles.label, marginTop: 10 }}>Safe constraints</div>
                      <div style={{ display: "grid", gap: 6 }}>
                        {CONSTRAINTS.map((c) => (
                          <label
                            key={c.key}
                            style={{
                              display: "flex",
                              gap: 8,
                              alignItems: "center",
                              fontSize: 13,
                              padding: "8px 10px",
                              borderRadius: 12,
                              border: "1px solid var(--border)",
                              background: constraints.includes(c.key) ? "rgba(37,99,235,0.08)" : "#fff",
                              fontWeight: 800,
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={constraints.includes(c.key)}
                              onChange={() => toggleConstraint(c.key)}
                              disabled={!!processing}
                            />
                            {c.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  style={{ ...styles.btnPrimary, width: "100%", marginTop: 12 }}
                  disabled={!!processing}
                  onClick={() =>
                    aiAction("rewrite", async () => {
                      const r = await aiRewrite({
                        text,
                        userId: uid,
                        platform,
                        mode,
                        tone,
                        creativeStyle,
                        constraints,
                      });
                      setText(r.result);
                    })
                  }
                >
                  Rewrite article
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT */}
        <aside style={{ display: "grid", gap: 12 }}>
          <section className="ui-card" style={{ ...styles.card }}>
            <div aria-hidden style={dotsBg} />
            <div style={{ ...styles.cardPad, position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                <div style={{ fontWeight: 950, display: "flex", gap: 8, alignItems: "center" }}>
                  <span>Article Lists</span>
                  <span aria-hidden>📚</span>
                </div>
                <div className="ui-muted" style={{ fontSize: 12, fontWeight: 900 }}>
                  {uid ? "Signed in" : "Not logged in"}
                </div>
              </div>

              <div style={{ marginTop: 10, ...styles.label }}>Filter</div>
              <input
                value={filter}
                placeholder="Filter by title…"
                onChange={(e) => setFilter(e.target.value)}
                style={styles.input}
                disabled={!uid}
              />

              <div style={{ marginTop: 12 }}>
                <div style={{ fontWeight: 950, marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
                  <span>Saved</span>
                  <span aria-hidden>💾</span>
                </div>
                <select
                  disabled={!uid || !!processing || savedArticles.length === 0}
                  style={{ ...styles.input, padding: "10px 12px" }}
                  onChange={(e) => {
                    const gid = e.target.value;
                    const a = savedArticles.find((x) => x.groupId === gid);
                    if (gid) handleRecall(gid, a?.title);
                  }}
                  value=""
                >
                  <option value="" disabled>
                    Select saved article…
                  </option>
                  {savedArticles.map((a) => (
                    <option key={a.groupId} value={a.groupId}>
                      {a.title || "(Untitled)"} — {a.groupId.slice(0, 8)} — {toDateLabel(a.createdAt)}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={{ fontWeight: 950, marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
                  <span>Published</span>
                  <span aria-hidden>🚀</span>
                </div>
                <select
                  disabled={!uid || !!processing || publishedArticles.length === 0}
                  style={{ ...styles.input, padding: "10px 12px" }}
                  onChange={(e) => {
                    const gid = e.target.value;
                    const a = publishedArticles.find((x) => x.groupId === gid);
                    if (gid) handleRecall(gid, a?.title);
                  }}
                  value=""
                >
                  <option value="" disabled>
                    Select published article…
                  </option>
                  {publishedArticles.map((a) => (
                    <option key={a.groupId} value={a.groupId}>
                      {a.title || "(Untitled)"} — {a.groupId.slice(0, 8)} — {toDateLabel(a.createdAt)}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginTop: 12 }}>
                <button style={{ ...styles.btn, width: "100%" }} disabled={!uid || !!processing} onClick={loadArticles}>
                  Reload lists
                </button>
              </div>
            </div>
          </section>

          <section className="ui-card" style={{ ...styles.card }}>
            <div aria-hidden style={dotsBg} />
            <div style={{ ...styles.cardPad, position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontWeight: 950, display: "flex", gap: 8, alignItems: "center" }}>
                  <span>Activity</span>
                  <span aria-hidden>🔔</span>
                </div>
                <div className="ui-muted" style={{ fontSize: 12, fontWeight: 900 }}>
                  Recent
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <div style={{ ...styles.label, marginBottom: 6 }}>Activity Log</div>
                <select style={{ ...styles.input, padding: "10px 12px" }} disabled>
                  <option>Select recent activity…</option>
                </select>
              </div>

              <div style={{ marginTop: 10, fontSize: 12 }}>
                {logs.length === 0 ? (
                  <div className="ui-muted" style={{ fontWeight: 800 }}>
                    No activity yet.
                  </div>
                ) : (
                  logs.map((l) => (
                    <div
                      key={l}
                      style={{
                        padding: "8px 10px",
                        borderRadius: 12,
                        border: "1px solid var(--border)",
                        marginBottom: 8,
                        background: "rgba(37,99,235,0.04)",
                        fontWeight: 800,
                      }}
                    >
                      {l}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </aside>
      </div>

      <style>{`
        @media (max-width: 1100px) {
          div[style*="grid-template-columns: 1fr 380px"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
