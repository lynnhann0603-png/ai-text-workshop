import { NextRequest, NextResponse } from "next/server";
import { callGeminiStructured } from "@/lib/gemini";
import { DeconstructionResult, deconstructionSchema } from "@/lib/schemas";
import { DECONSTRUCTION_SYSTEM_PROMPT, buildDeconstructionPrompt } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, apiKey } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "缺少小说文本" }, { status: 400 });
    }

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "缺少 Gemini API Key，请在设置页配置" },
        { status: 400 }
      );
    }

    const userPrompt = buildDeconstructionPrompt(text);

    const result = await callGeminiStructured<DeconstructionResult>(
      apiKey,
      DECONSTRUCTION_SYSTEM_PROMPT,
      userPrompt,
      deconstructionSchema
    );

    return NextResponse.json({ success: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Deconstruction error:", message);
    return NextResponse.json(
      { error: `AI 拆解失败：${message}` },
      { status: 500 }
    );
  }
}
