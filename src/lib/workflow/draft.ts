"use client";

export type WorkflowPlatform =
  | "facebook"
  | "linkedin"
  | "instagram"
  | "x"
  | "youtube"
  | "blog";

export type MediaPosition =
  | "cover"
  | "inline-top"
  | "inline-middle"
  | "inline-bottom"
  | "end";

export type WorkflowMediaItem = {
  id: string;
  name: string;
  mime: string;
  size: number;
  platform: WorkflowPlatform;
  position: MediaPosition;
  trim?: { startSec: number; endSec: number };
};

export type WorkflowLink = {
  id: string;
  anchor: string;
  url: string;
  label?: string;
};

export type WorkflowScheduleItem = {
  id: string;
  platform: WorkflowPlatform;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  note?: string;
};

export type WorkflowHashtags = {
  platform: WorkflowPlatform;
  count: number;
  tags: string[];
  generatedAt: number;
};

export type WorkflowDraft = {
  version: 1;
  updatedAt: number;
  title?: string;
  text: string;
  media: WorkflowMediaItem[];
  hashtags?: WorkflowHashtags;
  links: WorkflowLink[];
  linkedText?: string;
  schedules: WorkflowScheduleItem[];
};

const KEY = "anm.workflow.draft.v1";

function safeJsonParse<T>(s: string): T | null {
  try {
    return JSON.parse(s) as T;
  } catch {
    return null;
  }
}

export function newDraft(): WorkflowDraft {
  return {
    version: 1,
    updatedAt: Date.now(),
    title: "",
    text: "",
    media: [],
    links: [],
    schedules: [],
  };
}

export function loadDraft(): WorkflowDraft {
  if (typeof window === "undefined") return newDraft();
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return newDraft();
  const parsed = safeJsonParse<WorkflowDraft>(raw);
  if (!parsed || parsed.version !== 1) return newDraft();

  // Backfill any missing fields safely
  return {
    ...newDraft(),
    ...parsed,
    updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
    media: Array.isArray(parsed.media) ? parsed.media : [],
    links: Array.isArray(parsed.links) ? parsed.links : [],
    schedules: Array.isArray(parsed.schedules) ? parsed.schedules : [],
  };
}

export function saveDraft(patch: Partial<WorkflowDraft>): WorkflowDraft {
  if (typeof window === "undefined") return { ...newDraft(), ...patch, updatedAt: Date.now() };
  const current = loadDraft();
  const next: WorkflowDraft = {
    ...current,
    ...patch,
    version: 1,
    updatedAt: Date.now(),
  };
  window.localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function clearDraft() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall back
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function downloadJson(filename: string, data: unknown) {
  if (typeof window === "undefined") return;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}
