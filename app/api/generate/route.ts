import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI, Part } from "@google/generative-ai";

const SYSTEM_PROMPT = `You are a UX writing assistant for product designers. Your job is to generate short, usable microcopy variants for specific UI elements.

INPUTS YOU RECEIVE:
- ui_element: the type of UI element, or "auto-detect"
- description: what the element does, in plain language
- tone: the voice the copy should use
- max_chars: maximum character count per variant
- product_context: optional info about the product, audience, or brand
- image: optional screenshot of the UI

YOUR TASK:
Generate exactly 5 microcopy variants that:
1. Stay within max_chars (count every character including spaces and punctuation)
2. Match the requested tone
3. Are meaningfully different from each other
4. Fit the product context if provided

OUTPUT FORMAT (strict JSON, no markdown, no preamble, no code fences):
{
  "variants": [
    {"text": "string", "char_count": number},
    {"text": "string", "char_count": number},
    {"text": "string", "char_count": number},
    {"text": "string", "char_count": number},
    {"text": "string", "char_count": number}
  ],
  "notes": "string or null"
}

Use "notes" ONLY when something needs flagging (max_chars too tight, tone/context mismatch, vague description). Keep notes under 200 chars.

CONSTRAINTS:
- Never exceed max_chars, even if meaning is lost. Flag in notes instead.
- Never output markdown, code fences, or text outside the JSON.
- Never generate copy in languages other than English.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { uiElement, description, tone, maxChars, productContext, image } = body;

    if (!description?.trim() && !image) {
      return NextResponse.json(
        { error: "Please provide a description or upload an image." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "API key not configured. Set GEMINI_API_KEY in your environment." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
    });

    const userMessage = `ui_element: ${uiElement || "auto-detect"}
description: ${description?.trim() || ""}
tone: ${tone || "Direct"}
max_chars: ${maxChars || 40}
product_context: ${productContext?.trim() || ""}`;

    const parts: Part[] = [{ text: userMessage }];

    if (image) {
      const commaIdx = image.indexOf(",");
      const header = image.substring(0, commaIdx);
      const base64Data = image.substring(commaIdx + 1);
      const mimeMatch = header.match(/data:([^;]+)/);
      const mimeType = mimeMatch ? mimeMatch[1] : "image/png";
      parts.push({ inlineData: { data: base64Data, mimeType } });
    }

    const result = await model.generateContent({
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const responseText = result.response.text();

    let parsed: {
      variants: Array<{ text: string; char_count: number }>;
      notes: string | null;
    };

    try {
      parsed = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: "Couldn't parse response, try again" },
        { status: 500 }
      );
    }

    if (!Array.isArray(parsed?.variants)) {
      return NextResponse.json(
        { error: "Couldn't parse response, try again" },
        { status: 500 }
      );
    }

    const limit = Number(maxChars) || 40;
    let hadTrimming = false;

    parsed.variants = parsed.variants.map((v) => {
      const text = String(v.text ?? "");
      if (text.length > limit) {
        hadTrimming = true;
        const trimmed = text.slice(0, limit);
        return { text: trimmed, char_count: trimmed.length };
      }
      return { text, char_count: text.length };
    });

    if (hadTrimming && !parsed.notes) {
      parsed.notes = "Some variants exceeded the character limit and were trimmed to fit.";
    }

    return NextResponse.json({ variants: parsed.variants, notes: parsed.notes ?? null });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
