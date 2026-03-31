import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const VISION_MODEL_ID = "gemini-2.5-flash";

const OCR_SYSTEM_PROMPT = `你是一个拥有顶级 OCR 能力的助手。请提取用户上传的截图中的所有文字。

重要规则：
1. 如果是小说/文章截图，请自动过滤掉手机顶部状态栏（时间、信号、电量等）、底部导航栏、评论区、广告、App UI 元素等无关内容，只保留纯净的小说/文章正文。
2. 智能合并段落：截图中因为屏幕宽度限制导致的换行不是真正的段落分隔，请将同一段落内的文字合并为连续的一行文本。只在真正的段落之间保留换行（空行、首行缩进、明显的话题切换是段落分隔的标志）。
3. 如果有多张截图，请按照图片顺序依次提取文字并拼接。
4. 如果相邻截图之间有重叠的段落（用户截图时有重叠部分），请智能去重，只保留一份。
5. 直接返回提取的纯文本内容，不要包含任何解释、标记或格式说明。
6. 不要添加"以下是提取的文字："之类的前缀。`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { images, apiKey } = body;

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "缺少 Gemini API Key，请在设置页配置" },
        { status: 400 }
      );
    }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: "缺少图片数据" },
        { status: 400 }
      );
    }

    if (images.length > 30) {
      return NextResponse.json(
        { error: "单次最多支持 30 张图片" },
        { status: 400 }
      );
    }

    const client = new GoogleGenerativeAI(apiKey);
    const model = client.getGenerativeModel({
      model: VISION_MODEL_ID,
      systemInstruction: OCR_SYSTEM_PROMPT,
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 65536,
      },
    });

    // Build multimodal parts: images + text prompt
    const parts: Array<{ inlineData: { data: string; mimeType: string } } | { text: string }> = [];

    // Add all images
    for (const img of images) {
      if (!img.base64 || !img.mimeType) continue;
      parts.push({
        inlineData: {
          data: img.base64,
          mimeType: img.mimeType,
        },
      });
    }

    // Add text prompt
    parts.push({
      text: `请提取以上 ${images.length} 张截图中的所有小说正文文字。注意自动去重相邻截图的重叠段落。重要：截图中文字因屏幕宽度限制会在行末换行，但这不代表段落结束，请将同一段落内因行宽导致的换行合并为一行，只在真正的段落分界处保留换行。`,
    });

    const result = await model.generateContent(parts);
    const extractedText = result.response.text();

    if (!extractedText || extractedText.trim().length === 0) {
      return NextResponse.json(
        { error: "未能从图片中提取到文字，请确认截图内容" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      text: extractedText.trim(),
      imageCount: images.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("OCR error:", message);
    return NextResponse.json(
      { error: `图片识别失败：${message}` },
      { status: 500 }
    );
  }
}
