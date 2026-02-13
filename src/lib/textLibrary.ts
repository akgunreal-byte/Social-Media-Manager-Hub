import { aiSummarize, aiRewrite } from "@/lib/ai/aiClient";

export type SummaryLevel = "15" | "30" | "50";
export type RewritePlatform =
  | "linkedin"
  | "facebook"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "quora";

const CHUNK_SIZE = 2500;

function chunkText(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= CHUNK_SIZE) return [normalized];

  const sentences = normalized.match(/[^.!?]+[.!?]?(\s|$)/g) || [normalized];
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + sentence).length <= CHUNK_SIZE) {
      current += sentence;
    } else {
      if (current) chunks.push(current.trim());
      current = sentence;
    }
  }
  if (current) chunks.push(current.trim());
  return chunks;
}

async function summarizeChunks(chunks: string[], preset: SummaryLevel, userId?: string): Promise<string> {
  if (chunks.length === 1) {
    return (await aiSummarize({ text: chunks[0], preset, userId })).result;
  }

  // Summarize each chunk
  const summaries = await Promise.all(
    chunks.map(chunk => aiSummarize({ text: chunk, preset: "30", userId }).then(r => r.result))
  );

  // Combine summaries and summarize again
  const combined = summaries.join(" ");
  return (await aiSummarize({ text: combined, preset, userId })).result;
}

function normalizeText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function splitSentences(text: string): string[] {
  const cleaned = normalizeText(text);
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?]+[.!?]?/g);
  return (parts ?? [cleaned]).map((s) => s.trim()).filter(Boolean);
}

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

async function summarizeByPercent(text: string, percent: number, userId?: string): Promise<string> {
  const preset = percent === 15 ? "15" : percent === 50 ? "50" : "30";
  return (await aiSummarize({ text, userId, preset: preset as "15" | "30" | "50" })).result;
}



export async function summarize15(text: string, userId?: string): Promise<string> {
  return summarizeByPercent(text, 15, userId);
}

export async function summarize30(text: string, userId?: string): Promise<string> {
  return summarizeByPercent(text, 30, userId);
}

export async function summarize50(text: string, userId?: string): Promise<string> {
  return summarizeByPercent(text, 50, userId);
}

export async function summarizeText(text: string, level: SummaryLevel, userId?: string): Promise<string> {
  if (level === "15") return summarize15(text, userId);
  if (level === "50") return summarize50(text, userId);
  return summarize30(text, userId);
}

export async function rewriteForLinkedIn(text: string, userId?: string): Promise<string> {
  return (await aiRewrite({ text, platform: "linkedin", userId })).result;
}

export async function rewriteForFacebook(text: string, userId?: string): Promise<string> {
  return (await aiRewrite({ text, platform: "facebook", userId })).result;
}

export async function rewriteForInstagram(text: string, userId?: string): Promise<string> {
  return (await aiRewrite({ text, platform: "instagram", userId })).result;
}

export async function rewriteForYouTube(text: string, userId?: string): Promise<string> {
  return (await aiRewrite({ text, platform: "youtube-description", userId })).result;
}

export async function rewriteForTikTok(text: string, userId?: string): Promise<string> {
  return (await aiRewrite({ text, platform: "tiktok", userId })).result;
}

export async function rewriteForQuora(text: string, userId?: string): Promise<string> {
  return (await aiRewrite({ text, platform: "quora", userId })).result;
}

export async function rewriteForPlatform(text: string, platform: RewritePlatform, userId?: string): Promise<string> {
  if (platform === "linkedin") return rewriteForLinkedIn(text, userId);
  if (platform === "facebook") return rewriteForFacebook(text, userId);
  if (platform === "instagram") return rewriteForInstagram(text, userId);
  if (platform === "youtube") return rewriteForYouTube(text, userId);
  if (platform === "tiktok") return rewriteForTikTok(text, userId);
  return rewriteForQuora(text, userId);
}
