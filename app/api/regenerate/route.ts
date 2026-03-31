import { NextRequest, NextResponse } from "next/server";
import { callGeminiStructured } from "@/lib/gemini";
import { RegenerationResult, regenerationSchema } from "@/lib/schemas";
import { REGENERATION_SYSTEM_PROMPT, buildRegenerationPrompt } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey, snowflakes, characters, pacing, analysis } = body;

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "缺少 Gemini API Key，请在设置页配置" },
        { status: 400 }
      );
    }

    if (!snowflakes || !characters || !pacing || !analysis) {
      return NextResponse.json(
        { error: "缺少拆解数据，请先完成 AI 拆解" },
        { status: 400 }
      );
    }

    const userPrompt = buildRegenerationPrompt(snowflakes, characters, pacing, analysis);

    const result = await callGeminiStructured<RegenerationResult>(
      apiKey,
      REGENERATION_SYSTEM_PROMPT,
      userPrompt,
      regenerationSchema
    );

    return NextResponse.json({ success: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Regeneration error:", message);
    return NextResponse.json(
      { error: `创意重构失败：${message}` },
      { status: 500 }
    );
  }
}
