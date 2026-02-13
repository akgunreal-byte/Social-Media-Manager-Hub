"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  WorkflowPlatform,
  MediaPosition,
  WorkflowMediaItem,
  copyToClipboard,
  downloadJson,
  loadDraft,
  saveDraft,
  uid,
} from '@/lib/workflow/draft';

const PLATFORMS: { value: WorkflowPlatform; label: string }[] = [
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "x", label: "X (Twitter)" },
  { value: "youtube", label: "YouTube" },
  { value: "blog", label: "Blog" },
];

const POSITIONS: { value: MediaPosition; label: string }[] = [
  { value: "cover", label: "Cover" },
  { value: "inline-top", label: "Inline (Top)" },
  { value: "inline-middle", label: "Inline (Middle)" },
  { value: "inline-bottom", label: "Inline (Bottom)" },
  { value: "end", label: "End" },
];

function isVideo(mime: string) {
  return mime.startsWith("video/");
}
function isImage(mime: string) {
  return mime.startsWith("image/");
}
function isPdf(mime: string) {
  return mime === "application/pdf";
}
function isHtml(mime: string) {
  return mime === "text/html";
}

function guessMimeFromName(name: string) {
  const n = name.toLowerCase();
  if (n.endsWith(".png")) return "image/png";
  if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
  if (n.endsWith(".svg")) return "image/svg+xml";
  if (n.endsWith(".bmp")) return "image/bmp";
  if (n.endsWith(".webp")) return "image/webp";
  if (n.endsWith(".gif")) return "image/gif";
  if (n.endsWith(".pdf")) return "application/pdf";
  if (n.endsWith(".html") || n.endsWith(".htm")) return "text/html";
  if (n.endsWith(".mp4")) return "video/mp4";
  if (n.endsWith(".mov")) return "video/quicktime";
  if (n.endsWith(".webm")) return "video/webm";
  return "application/octet-stream";
}

function guessKindFromUrl(url: string): MediaKind {
  const u = url.toLowerCase().split("?")[0].split("#")[0];
  if (u.endsWith(".png") || u.endsWith(".jpg") || u.endsWith(".jpeg") || u.endsWith(".webp") || u.endsWith(".gif") || u.endsWith(".svg") || u.endsWith(".bmp")) return "image";
  if (u.endsWith(".mp4") || u.endsWith(".mov") || u.endsWith(".webm")) return "video";
  if (u.endsWith(".pdf")) return "pdf";
  if (u.endsWith(".html") || u.endsWith(".htm")) return "html";
  return "webpage";
}

type MediaKind = "image" | "video" | "pdf" | "html" | "webpage";

type MediaUIItem = WorkflowMediaItem & {
  // URL-based imports:
  url?: string;
  kind?: MediaKind;

  // UI-only (NOT persisted):
  localUrl?: string;

  // simple function metadata:
  rotateDeg?: number; // images only
};

export default function MediaManager({ userId: _userId }: { userId?: string }) {
  const router = useRouter();

  const [title, setTitle] = useState<string>("");
  const [text, setText] = useState<string>("");
  const [media, setMedia] = useState<MediaUIItem[]>([]);
  const [status, setStatus] = useState<string>("");

  // URL import UI
  const [urlInput, setUrlInput] = useState<string>("");
  const [urlPlatform, setUrlPlatform] = useState<WorkflowPlatform>("instagram");
  const [urlPosition, setUrlPosition] = useState<MediaPosition>("cover");

  // Track objectURLs so we can revoke them
  const objectUrlsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    const d = loadDraft();
    setTitle(d.title || "");
    setText(d.linkedText || d.text || "");

    // Draft may store plain WorkflowMediaItem[]; we hydrate to UI type
    const loaded = (d.media || []) as MediaUIItem[];
    setMedia(loaded);
  }, []);

  // Cleanup all object URLs on unmount
  useEffect(() => {
    return () => {
      const map = objectUrlsRef.current;
      Object.values(map).forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
      objectUrlsRef.current = {};
    };
  }, []);

  const hasText = !!text.trim();

  const totalSize = useMemo(
    () =>
      media.reduce(
        (sum, m) => sum + (Number.isFinite((m as any).size) ? (m as any).size : 0),
        0
      ),
    [media]
  );

  // Persist only safe fields (strip localUrl)
  const persistMedia = (items: MediaUIItem[]) =>
    items.map((m) => {
      const { localUrl, ...rest } = m;
      return rest as WorkflowMediaItem;
    });

  const save = () => {
    saveDraft({ title, text, media: persistMedia(media) });
    setStatus("Saved.");
    setTimeout(() => setStatus(""), 1500);
  };

  const exportDraft = () => {
    const d = saveDraft({ title, text, media: persistMedia(media) });
    downloadJson("anm-workflow-draft.json", d);
    setStatus("Exported.");
    setTimeout(() => setStatus(""), 1500);
  };

  const importDraftFile = async (file: File | null) => {
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);

      const nextText = String(parsed?.linkedText ?? parsed?.text ?? "");
      const nextTitle = String(parsed?.title ?? "");
      const nextMedia = Array.isArray(parsed?.media) ? (parsed.media as MediaUIItem[]) : [];

      setTitle(nextTitle);
      setText(nextText);
      setMedia(nextMedia);

      saveDraft({ title: nextTitle, text: nextText, media: persistMedia(nextMedia) });
      setStatus("Imported draft (JSON).");
      setTimeout(() => setStatus(""), 1500);
    } catch (e: any) {
      setStatus(e?.message || "Import failed.");
    }
  };

  const onPickFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newItems: MediaUIItem[] = Array.from(files).map((f) => {
      const mime = (f.type && f.type.trim()) ? f.type : guessMimeFromName(f.name);
      const kind: MediaKind =
        isVideo(mime) ? "video" :
        isImage(mime) ? "image" :
        isPdf(mime) ? "pdf" :
        isHtml(mime) ? "html" :
        "webpage";

      const id = uid("media");
      const localUrl = URL.createObjectURL(f);
      objectUrlsRef.current[id] = localUrl;

      return {
        id,
        name: f.name,
        mime,
        size: f.size,
        platform: "instagram",
        position: "cover",
        trim: isVideo(mime) ? { startSec: 0, endSec: 0 } : undefined,

        // UI extras:
        localUrl,
        kind,
        rotateDeg: 0,
      };
    });

    setMedia((prev) => [...newItems, ...prev]);
    setStatus("Added files. Preview is visible. Use Save.");
    setTimeout(() => setStatus(""), 1800);
  };

  // ✅ One picker: JSON + media + html + pdf + svg + bmp etc
  const handleImportOrMedia = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const jsonFiles: File[] = [];
    const otherFiles: File[] = [];

    for (const f of Array.from(files)) {
      const name = f.name.toLowerCase();
      const isJson =
        f.type === "application/json" || name.endsWith(".json");

      if (isJson) jsonFiles.push(f);
      else otherFiles.push(f);
    }

    if (jsonFiles.length) {
      await importDraftFile(jsonFiles[0]);
    }

    if (otherFiles.length) {
      const dt = new DataTransfer();
      otherFiles.forEach((f) => dt.items.add(f));
      onPickFiles(dt.files);
    }

    if (!jsonFiles.length && !otherFiles.length) {
      setStatus("Nothing imported.");
      setTimeout(() => setStatus(""), 1500);
    }
  };

  const addFromUrl = () => {
    const url = urlInput.trim();
    if (!url) return;

    let parsed: URL | null = null;
    try {
      parsed = new URL(url);
    } catch {
      setStatus("Invalid URL.");
      setTimeout(() => setStatus(""), 1500);
      return;
    }

    const kind = guessKindFromUrl(parsed.toString());
    const mime = guessMimeFromName(parsed.pathname || "file");

    const id = uid("media");
    const nameFromUrl = decodeURIComponent((parsed.pathname || "").split("/").pop() || "web-item");

    const item: MediaUIItem = {
      id,
      name: nameFromUrl,
      mime: mime || "application/octet-stream",
      size: 0,
      platform: urlPlatform,
      position: urlPosition,
      trim: kind === "video" ? { startSec: 0, endSec: 0 } : undefined,

      url: parsed.toString(),
      kind,
      rotateDeg: 0,
    };

    setMedia((prev) => [item, ...prev]);
    setUrlInput("");
    setStatus(kind === "webpage" ? "Webpage added." : "Web media added.");
    setTimeout(() => setStatus(""), 1500);
  };

  const updateItem = (id: string, patch: Partial<MediaUIItem>) => {
    setMedia((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const removeItem = (id: string) => {
    setMedia((prev) => prev.filter((m) => m.id !== id));

    // revoke objectURL if it exists
    const u = objectUrlsRef.current[id];
    if (u) {
      try {
        URL.revokeObjectURL(u);
      } catch {}
      delete objectUrlsRef.current[id];
    }
  };

  const moveItem = (id: string, dir: -1 | 1) => {
    setMedia((prev) => {
      const idx = prev.findIndex((m) => m.id === id);
      if (idx < 0) return prev;
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [it] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, it);
      return copy;
    });
  };

  const rotateImage = (id: string, delta: number) => {
    setMedia((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, rotateDeg: ((m.rotateDeg ?? 0) + delta) % 360 } : m
      )
    );
  };

  const nextHashtags = async () => {
    const d = saveDraft({ title, text, media: persistMedia(media) });
    if (d.text?.trim()) await copyToClipboard(d.text);
    router.push("/admin/workflow/hashtags");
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

  const previewBox: React.CSSProperties = {
    width: 160,
    height: 120,
    borderRadius: 14,
    border: "1px solid var(--border)",
    overflow: "hidden",
    background: "rgba(2,6,23,.02)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const previewUrlFor = (m: MediaUIItem) => m.localUrl || m.url || "";

  const renderPreview = (m: MediaUIItem) => {
    const src = previewUrlFor(m);
    if (!src) {
      return <div style={{ color: "var(--muted)", fontWeight: 800, fontSize: 12 }}>No preview</div>;
    }

    const kind = m.kind || (
      isVideo(m.mime) ? "video" :
      isImage(m.mime) ? "image" :
      isPdf(m.mime) ? "pdf" :
      isHtml(m.mime) ? "html" :
      "webpage"
    );

    if (kind === "image") {
      return (
        <img
          src={src}
          alt={m.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `rotate(${m.rotateDeg ?? 0}deg)`,
          }}
        />
      );
    }

    if (kind === "video") {
      return (
        <video
          src={src}
          controls
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      );
    }

    if (kind === "pdf") {
      // Works for local objectURL and some direct pdf URLs
      return (
        <object data={src} type="application/pdf" width="100%" height="100%">
          <div style={{ padding: 10, textAlign: "center", fontSize: 12, fontWeight: 800, color: "var(--muted)" }}>
            PDF preview not available. Use Open.
          </div>
        </object>
      );
    }

    if (kind === "html") {
      // local .html or direct html url might be blocked by X-Frame-Options; fallback shows link
      return (
        <iframe
          src={src}
          title={m.name}
          style={{ width: "100%", height: "100%", border: "0" }}
        />
      );
    }

    // webpage link card
    return (
      <div style={{ padding: 10, textAlign: "center" }}>
        <div style={{ fontWeight: 950, fontSize: 12 }}>Webpage</div>
        <div style={{ color: "var(--muted)", fontWeight: 800, fontSize: 11, marginTop: 6, wordBreak: "break-word" }}>
          {src}
        </div>
      </div>
    );
  };

  const openItem = (m: MediaUIItem) => {
    const src = previewUrlFor(m);
    if (!src) return;
    window.open(src, "_blank", "noopener,noreferrer");
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 14, alignItems: "start" }}>
      <div style={card}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: "0 0 8px" }}>Media Manager</h2>
            <p style={{ marginTop: 0, color: "var(--muted)" }}>
              Import files or URLs. Previews are visible. Save/import/export/trim/position supported.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button style={btn} onClick={save}>Save</button>
            <button style={btn} onClick={exportDraft}>Export</button>

            {/* ✅ JSON + media + html + pdf + svg + bmp */}
            <label style={{ ...btn, display: "inline-flex", alignItems: "center", gap: 8 }}>
              Import / Add Files
              <input
                type="file"
                multiple
                accept="application/json,.json,image/*,image/svg+xml,image/bmp,application/pdf,text/html,.html,.htm,video/*"
                onChange={(e) => handleImportOrMedia(e.target.files)}
                style={{ display: "none" }}
              />
            </label>

            <button
              style={primaryBtn}
              onClick={nextHashtags}
              disabled={!hasText}
              title={!hasText ? "No text found from previous step" : "Continue"}
            >
              Next: Hashtags →
            </button>
          </div>
        </div>

        {status ? <div style={{ marginTop: 10, fontWeight: 900 }}>{status}</div> : null}

        {/* ✅ Add from URL (web image OR webpage) */}
        <div style={{ marginTop: 14, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)" }}>
          <div style={{ fontWeight: 950, marginBottom: 10 }}>Add from URL (web image / pdf / webpage)</div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 150px 150px auto", gap: 10 }}>
            <input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste URL (image / pdf / video / webpage)"
              style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
            />
            <select
              value={urlPlatform}
              onChange={(e) => setUrlPlatform(e.target.value as WorkflowPlatform)}
              style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
            >
              {PLATFORMS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <select
              value={urlPosition}
              onChange={(e) => setUrlPosition(e.target.value as MediaPosition)}
              style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
            >
              {POSITIONS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <button style={btn} onClick={addFromUrl} disabled={!urlInput.trim()}>
              Add URL
            </button>
          </div>

          <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>
            Supports: png, jpg/jpeg, svg, bmp, pdf, html, videos, and normal webpages (saved as link).
          </div>
        </div>

        <div style={{ marginTop: 14, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)" }}>
          <div style={{ fontWeight: 950 }}>Current Draft</div>
          <div style={{ marginTop: 6, color: "var(--muted)", fontWeight: 800 }}>
            Title: {title ? title : "-"}
          </div>
          <div style={{ marginTop: 6, color: "var(--muted)", fontWeight: 800 }}>
            Text: {text ? `${Math.min(text.length, 140)} chars preview` : "-"}
          </div>
        </div>

        <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontWeight: 950 }}>Media Items</div>
          <label style={{ ...btn, display: "inline-flex", alignItems: "center", gap: 8 }}>
            Add Media
            <input
              type="file"
              multiple
              accept="image/*,image/svg+xml,image/bmp,application/pdf,text/html,.html,.htm,video/*"
              onChange={(e) => onPickFiles(e.target.files)}
              style={{ display: "none" }}
            />
          </label>
        </div>

        <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>
          {media.length} item(s) · total file size: {(totalSize / (1024 * 1024)).toFixed(2)} MB
        </div>

        <div style={{ marginTop: 12, display: "grid", gap: 12 }}>
          {media.map((m) => {
            const kind = m.kind || (
              isVideo(m.mime) ? "video" :
              isImage(m.mime) ? "image" :
              isPdf(m.mime) ? "pdf" :
              isHtml(m.mime) ? "html" :
              "webpage"
            );

            return (
              <div key={m.id} style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 12, background: "#fff" }}>
                <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 12, alignItems: "start" }}>
                  {/* Preview */}
                  <div style={previewBox}>
                    {renderPreview(m)}
                  </div>

                  {/* Controls */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                      <div style={{ minWidth: 240 }}>
                        <div style={{ fontSize: 12, fontWeight: 900, color: "var(--muted)", marginBottom: 6 }}>
                          Name
                        </div>
                        <input
                          value={m.name}
                          onChange={(e) => updateItem(m.id, { name: e.target.value })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
                        />
                        <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800, marginTop: 6 }}>
                          {m.mime} · {m.size ? `${(m.size / 1024).toFixed(0)} KB` : "web"}
                        </div>
                        {m.url ? (
                          <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800, marginTop: 4, wordBreak: "break-word" }}>
                            URL: {m.url}
                          </div>
                        ) : null}
                      </div>

                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        <button style={btn} onClick={() => moveItem(m.id, -1)} title="Move up">↑</button>
                        <button style={btn} onClick={() => moveItem(m.id, 1)} title="Move down">↓</button>
                        <button style={btn} onClick={() => openItem(m)} title="Open">Open</button>
                        {kind === "image" ? (
                          <button style={btn} onClick={() => rotateImage(m.id, 90)} title="Rotate image">
                            Rotate ↻
                          </button>
                        ) : null}
                        <button style={btn} onClick={() => removeItem(m.id)} title="Remove">
                          Remove
                        </button>
                      </div>
                    </div>

                    <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 900, color: "var(--muted)", marginBottom: 6 }}>Platform</div>
                        <select
                          value={m.platform}
                          onChange={(e) => updateItem(m.id, { platform: e.target.value as WorkflowPlatform })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
                        >
                          {PLATFORMS.map((p) => (
                            <option key={p.value} value={p.value}>{p.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div style={{ fontSize: 12, fontWeight: 900, color: "var(--muted)", marginBottom: 6 }}>Position in post</div>
                        <select
                          value={m.position}
                          onChange={(e) => updateItem(m.id, { position: e.target.value as MediaPosition })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
                        >
                          {POSITIONS.map((p) => (
                            <option key={p.value} value={p.value}>{p.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {isVideo(m.mime) ? (
                      <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 900, color: "var(--muted)", marginBottom: 6 }}>Trim start (sec)</div>
                          <input
                            type="number"
                            min={0}
                            value={m.trim?.startSec ?? 0}
                            onChange={(e) =>
                              updateItem(m.id, {
                                trim: {
                                  startSec: Number(e.target.value || 0),
                                  endSec: m.trim?.endSec ?? 0,
                                },
                              })
                            }
                            style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
                          />
                        </div>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 900, color: "var(--muted)", marginBottom: 6 }}>Trim end (sec)</div>
                          <input
                            type="number"
                            min={0}
                            value={m.trim?.endSec ?? 0}
                            onChange={(e) =>
                              updateItem(m.id, {
                                trim: {
                                  startSec: m.trim?.startSec ?? 0,
                                  endSec: Number(e.target.value || 0),
                                },
                              })
                            }
                            style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--border)" }}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}

          {!media.length ? (
            <div style={{ padding: 14, borderRadius: 14, border: "1px dashed var(--border)", color: "var(--muted)", fontWeight: 800 }}>
              No media yet. Use “Import / Add Files” or paste a URL above.
            </div>
          ) : null}
        </div>

        {/* Post Previews Section */}
        <div style={{ marginTop: 20 }}>
          <h3 style={{ margin: "0 0 12px" }}>Post Previews</h3>
          <p style={{ marginTop: 0, color: "var(--muted)", fontSize: 14 }}>
            See how your post will look on each platform with the selected media positions.
          </p>

          <div style={{ marginTop: 12, display: "grid", gap: 16 }}>
            {PLATFORMS.map((platform) => {
              const platformMedia = media.filter((m) => m.platform === platform.value);
              if (platformMedia.length === 0) return null;

              const coverMedia = platformMedia.filter((m) => m.position === "cover");
              const inlineTopMedia = platformMedia.filter((m) => m.position === "inline-top");
              const inlineMiddleMedia = platformMedia.filter((m) => m.position === "inline-middle");
              const inlineBottomMedia = platformMedia.filter((m) => m.position === "inline-bottom");
              const endMedia = platformMedia.filter((m) => m.position === "end");

              return (
                <div key={platform.value} style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 16, background: "#fff" }}>
                  <div style={{ fontWeight: 950, marginBottom: 12, color: "var(--primary)" }}>
                    {platform.label} Post Preview
                  </div>

                  {/* Cover Media */}
                  {coverMedia.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      {coverMedia.map((m) => (
                        <div key={m.id} style={{ width: "100%", maxHeight: 300, borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)" }}>
                          {renderPreview(m)}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Title */}
                  {title && (
                    <div style={{ fontWeight: 900, fontSize: 16, marginBottom: 8 }}>
                      {title}
                    </div>
                  )}

                  {/* Inline Top Media */}
                  {inlineTopMedia.length > 0 && (
                    <div style={{ marginBottom: 12, display: "grid", gap: 8 }}>
                      {inlineTopMedia.map((m) => (
                        <div key={m.id} style={{ width: "100%", maxHeight: 200, borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
                          {renderPreview(m)}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Text */}
                  {text && (
                    <div style={{ marginBottom: 12, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
                      {text}
                    </div>
                  )}

                  {/* Inline Middle Media */}
                  {inlineMiddleMedia.length > 0 && (
                    <div style={{ marginBottom: 12, display: "grid", gap: 8 }}>
                      {inlineMiddleMedia.map((m) => (
                        <div key={m.id} style={{ width: "100%", maxHeight: 200, borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
                          {renderPreview(m)}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline Bottom Media */}
                  {inlineBottomMedia.length > 0 && (
                    <div style={{ marginBottom: 12, display: "grid", gap: 8 }}>
                      {inlineBottomMedia.map((m) => (
                        <div key={m.id} style={{ width: "100%", maxHeight: 200, borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
                          {renderPreview(m)}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* End Media */}
                  {endMedia.length > 0 && (
                    <div style={{ display: "grid", gap: 8 }}>
                      {endMedia.map((m) => (
                        <div key={m.id} style={{ width: "100%", maxHeight: 200, borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
                          {renderPreview(m)}
                        </div>
                      ))}
                    </div>
                  )}

                  {!title && !text && platformMedia.length === 0 && (
                    <div style={{ color: "var(--muted)", fontStyle: "italic", padding: 20, textAlign: "center" }}>
                      No content to preview for this platform
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {PLATFORMS.every((p) => media.filter((m) => m.platform === p.value).length === 0) && (
            <div style={{ padding: 20, borderRadius: 14, border: "1px dashed var(--border)", color: "var(--muted)", fontWeight: 800, textAlign: "center" }}>
              No media assigned to any platform yet. Add media and assign platforms to see previews.
            </div>
          )}
        </div>
      </div>

      <aside style={{ ...card, alignSelf: "start" }}>
        <h3 style={{ margin: "0 0 6px" }}>Tips</h3>
        <p style={{ marginTop: 0, color: "var(--muted)", fontSize: 13 }}>
          Files show a visible preview. For URL items, preview depends on the site allowing embedding.
        </p>

        <div style={{ marginTop: 10, padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)" }}>
          <div style={{ fontWeight: 950 }}>Supported imports</div>
          <ul style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 13, lineHeight: 1.55 }}>
            <li>Files: PNG, JPG/JPEG, SVG, BMP, PDF, HTML, video</li>
            <li>URL: web images / pdf / videos / normal webpages</li>
            <li>JSON draft import/export stays available</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
