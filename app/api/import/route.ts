import { NextRequest, NextResponse } from "next/server";
import { setImportedText } from "@/lib/imported-text";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'text' field" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (text.trim().length < 100) {
      return NextResponse.json(
        { error: "文本内容过短，请至少提供100字以上的小说内容" },
        { status: 400, headers: corsHeaders }
      );
    }

    // 存储导入的文本到服务端内存
    setImportedText(text.trim());

    return NextResponse.json(
      {
        success: true,
        charCount: text.trim().length,
      },
      { headers: corsHeaders }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400, headers: corsHeaders }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}
