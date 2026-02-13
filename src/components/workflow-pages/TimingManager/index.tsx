"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  WorkflowPlatform,
  WorkflowScheduleItem,
  copyToClipboard,
  downloadJson,
  loadDraft,
  saveDraft,
  uid,
} from '@/lib/workflow/draft';

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function daysInMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}
function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

const PLATFORMS: { value: WorkflowPlatform; label: string }[] = [
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "x", label: "X (Twitter)" },
  { value: "youtube", label: "YouTube" },
  { value: "blog", label: "Blog" },
];

export default function TimingManager({ userId: _userId }: { userId?: string }) {
  const router = useRouter();

  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<string>("");

  const [title, setTitle] = useState<string>("");
  const [text, setText] = useState<string>("");

  const [platform, setPlatform] = useState<WorkflowPlatform>("instagram");
  const [time, setTime] = useState<string>("12:00");
  const [note, setNote] = useState<string>("");
  const [schedules, setSchedules] = useState<WorkflowScheduleItem[]>([]);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    const d = loadDraft();
    setTitle(d.title || "");
    setText(d.linkedText || d.text || "");
    setSchedules(d.schedules || []);
  }, []);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = useMemo(() => new Date(year, month, 1).getDay(), [year, month]); // 0 Sun
  const count = useMemo(() => daysInMonth(cursor), [cursor]);

  const cells = useMemo(() => {
    const arr: (number | null)[] = [];
    const mondayFirst = (firstDay + 6) % 7;
    for (let i = 0; i < mondayFirst; i++) arr.push(null);
    for (let d = 1; d <= count; d++) arr.push(d);
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [firstDay, count]);

  const monthKey = `${year}-${pad2(month + 1)}`;
  const selectedDate = selected || ""; // YYYY-MM-DD

  const card: React.CSSProperties = {
    background: "#fff",
    border: "1px solid var(--border)",
    borderRadius: 16,
    padding: 16,
    boxShadow: "var(--shadow)",
  };

  const btn: React.CSSProperties = {
    padding: "8px 10px",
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
    padding: "10px 12px",
  };

  const save = () => {
    saveDraft({ title, text, schedules });
    setStatus("Saved.");
    setTimeout(() => setStatus(""), 1500);
  };

  const exportDraft = () => {
    const d = saveDraft({ title, text, schedules });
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
      const nextSchedules = Array.isArray(parsed?.schedules) ? (parsed.schedules as WorkflowScheduleItem[]) : [];

      setTitle(nextTitle);
      setText(nextText);
      setSchedules(nextSchedules);
      saveDraft({ title: nextTitle, text: nextText, schedules: nextSchedules });

      setStatus("Imported.");
      setTimeout(() => setStatus(""), 1500);
    } catch (e: any) {
      setStatus(e?.message || "Import failed.");
    }
  };

  const addSchedule = () => {
    if (!selectedDate) {
      setStatus("Pick a date from the calendar first.");
      return;
    }
    if (!time) {
      setStatus("Pick a time.");
      return;
    }

    const item: WorkflowScheduleItem = {
      id: uid("schedule"),
      platform,
      date: selectedDate,
      time,
      note: note.trim() || undefined,
    };

    setSchedules((prev) => [item, ...prev]);
    setNote("");
    setStatus("Scheduled.");
    setTimeout(() => setStatus(""), 1500);
  };

  const removeSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
  };

  const nextPublishing = async () => {
    const d = saveDraft({ title, text, schedules });
    if (d.text?.trim()) await copyToClipboard(d.text);
    router.push("/admin/workflow/publishing");
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 14 }}>
      <div style={card}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: "0 0 8px" }}>Timing Manager</h2>
            <p style={{ marginTop: 0, color: "var(--muted)" }}>
              Pick a date and schedule your post. Next step: Publishing.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button style={btn} onClick={save}>Save</button>
            <button style={btn} onClick={exportDraft}>Export</button>
            <label style={{ ...btn, display: "inline-flex", alignItems: "center", gap: 8 }}>
              Import
              <input
                type="file"
                accept="application/json"
                onChange={(e) => importDraftFile(e.target.files?.[0] ?? null)}
                style={{ display: "none" }}
              />
            </label>
            <button style={primaryBtn} onClick={nextPublishing} disabled={!text.trim()}>
              Next: Publish →
            </button>
          </div>
        </div>

        {status ? <div style={{ marginTop: 10, fontWeight: 900 }}>{status}</div> : null}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 10 }}>
          <button
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            style={btn}
          >
            ← Prev
          </button>
          <div style={{ fontWeight: 950 }}>{monthKey}</div>
          <button
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            style={btn}
          >
            Next →
          </button>
        </div>

        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} style={{ fontSize: 12, fontWeight: 900, color: "var(--muted)", padding: "4px 6px" }}>{d}</div>
          ))}

          {cells.map((d, idx) => {
            const key = d ? `${monthKey}-${pad2(d)}` : `empty-${idx}`;
            const isSelected = d && selected === key;
            return (
              <button
                key={key}
                disabled={!d}
                onClick={() => d && setSelected(key)}
                style={{
                  minHeight: 64,
                  borderRadius: 14,
                  border: "1px solid var(--border)",
                  background: !d ? "transparent" : isSelected ? "rgba(59,130,246,.14)" : "#fff",
                  cursor: d ? "pointer" : "default",
                  textAlign: "left",
                  padding: "8px 10px",
                  fontWeight: 900,
                }}
              >
                {d ? d : ""}
                {isSelected ? (
                  <div style={{ fontSize: 12, fontWeight: 800, color: "var(--muted)", marginTop: 6 }}>Selected</div>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <aside style={{ ...card, alignSelf: "start" }}>
        <h3 style={{ margin: "0 0 6px" }}>Schedule Panel</h3>
        <p style={{ marginTop: 0, color: "var(--muted)", fontSize: 13 }}>
          Pick a date and create schedule entries (platform + time).
        </p>

        <div style={{ padding: 12, borderRadius: 14, border: "1px solid var(--border)", background: "rgba(2,6,23,.02)" }}>
          <div style={{ fontWeight: 950 }}>Selected date</div>
          <div style={{ marginTop: 6, color: "var(--muted)", fontWeight: 800 }}>
            {selectedDate ? selectedDate : "None"}
          </div>
        </div>

        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          <div>
            <div style={labelStyle}>Platform</div>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as WorkflowPlatform)}
              style={inputStyle}
            >
              {PLATFORMS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div style={labelStyle}>Time</div>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <div style={labelStyle}>Note (optional)</div>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Morning post" style={inputStyle} />
          </div>

          <button style={primaryBtn} onClick={addSchedule}>
            Add Schedule
          </button>
        </div>

        {schedules.length ? (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontWeight: 950 }}>Scheduled items</div>
            <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
              {schedules.map((s) => (
                <div key={s.id} style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 950 }}>{s.date} · {s.time}</div>
                      <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800, marginTop: 4 }}>
                        {s.platform}{s.note ? ` · ${s.note}` : ""}
                      </div>
                    </div>
                    <button style={btn} onClick={() => removeSchedule(s.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 14, color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>
            No scheduled items yet.
          </div>
        )}

        <div style={{ marginTop: 14, color: "var(--muted)", fontSize: 12 }}>
          Tip: you can schedule multiple platforms for the same text.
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
