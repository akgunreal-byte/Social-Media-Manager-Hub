import { getFirestore } from "firebase-admin/firestore";

type AiUsageLog = {
  uid: string;
  feature: "summarize" | "rewrite" | "hashtag";
  inputChars: number;
  model: string;
};

export async function logAiUsage(log: AiUsageLog) {
  try {
    const db = getFirestore(); // ✅ inside function
    await db.collection("ai_usage").add({
      ...log,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("aiUsage log failed:", err);
  }
}
