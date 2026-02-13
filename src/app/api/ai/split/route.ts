import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text || text.length < 50) {
      return NextResponse.json({ sections: [text] });
    }

    const prompt = `
Split the following text into meaningful logical sections.
Each section should preserve full ideas and be roughly 2000–3000 characters max.
Return ONLY a JSON array of strings. No explanation.

TEXT:
${text}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a text segmentation engine." },
        { role: "user", content: prompt },
      ],
      temperature: 0.1,
    });

    const raw = completion.choices[0].message.content;

    let sections: string[];

    try {
      sections = JSON.parse(raw || "[]");
    } catch {
      // fallback if AI formatting is weird
      sections = [text];
    }

    return NextResponse.json({ sections });

  } catch (err) {
    console.error("Split error:", err);

    return NextResponse.json(
      { error: "Failed to split text" },
      { status: 500 }
    );
  }
}
