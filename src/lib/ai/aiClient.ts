// src/lib/ai/aiClient.ts

import { auth } from '@/lib/firebase/firebase-config';

type PostJsonOptions = {
  timeoutMs?: number;
};

async function getIdTokenOrThrow() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not logged in.");
  return user.getIdToken();
}

async function postJSON<T>(
  url: string,
  body: any,
  opts: PostJsonOptions = {}
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    opts.timeoutMs ?? 120_000
  );

  try {
    const token = await getIdTokenOrThrow();

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // ✅ REQUIRED by your API route
      },
      body: JSON.stringify(body ?? {}),
      signal: controller.signal,
    });

    const raw = await res.text(); // always read raw first
    let json: any = null;

    try {
      json = raw ? JSON.parse(raw) : null;
    } catch {
      // server might return HTML or plain text
    }

    if (!res.ok) {
      const msg =
        json?.error ||
        json?.message ||
        raw ||
        `Request failed (${res.status})`;

      throw new Error(`${msg} [${res.status}] ${url}`);
    }

    return (json ?? {}) as T;
  } catch (e: any) {
    if (e?.name === "AbortError") {
      throw new Error(`Request timed out ${url}`);
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}

/* ───────────────── wrappers ───────────────── */

export async function aiSummarize(payload: {
  text: string;
  userId?: string;
  preset?: "15" | "30" | "50"; // ✅ new
}) {
  return postJSON<{ result: string }>("/api/ai/summarize", payload);
}

export async function aiRewrite(payload: {
  text: string;
  userId?: string;

  platform?: string; // ✅ new
  mode?: string; // ✅ new
  tone?: string; // ✅ new

  creativeStyle?: string; // ✅ new
  constraints?: string[]; // ✅ new
}) {
  return postJSON<{ result: string }>("/api/ai/rewrite", payload);
}

export async function aiHashtags(payload: {
  text: string;
  platform?: string;
  count?: number;
  userId?: string;
}) {
  return postJSON<{ hashtags: string[] }>("/api/ai/hashtags", payload);
}
