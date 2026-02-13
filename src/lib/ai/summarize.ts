/* =====================================
   MAIN SUMMARIZE FUNCTION (SMART)
===================================== */

export async function summarizeText(
  fullText: string,
  percent: 15 | 30 | 50
) {
  if (!fullText.trim()) return "";

  // 1️⃣ Ask AI to split meaningfully
  const sections = await splitMeaningfully(fullText);

  // 2️⃣ Summarize each section (safe size)
  const summaries: string[] = [];

  for (const section of sections) {
    const summary = await summarizeChunk(section, 50);
    summaries.push(summary);
  }

  // 3️⃣ Merge summaries
  const merged = summaries.join("\n");

  // 4️⃣ Final compression to target %
  const finalSummary = await summarizeChunk(
    merged,
    percent
  );

  return finalSummary;
}

/* =====================================
   MEANINGFUL SPLITTING VIA AI
===================================== */

async function splitMeaningfully(text: string): Promise<string[]> {
  const res = await fetch("/api/ai/split", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    throw new Error("AI splitting failed");
  }

  const data = await res.json();

  return data.sections; // array of logical chunks
}

/* =====================================
   SUMMARIZE SINGLE CHUNK
===================================== */

async function summarizeChunk(
  text: string,
  percent: number
) {
  const res = await fetch("/api/ai/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      percent,
    }),
  });

  if (!res.ok) {
    throw new Error("AI summarize failed");
  }

  const data = await res.json();

  return data.summary;
}
