import { NextRequest, NextResponse } from "next/server";
import { createSpaceFolder } from "@/lib/tencent-mcp";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mcpToken, title, parentNodeID } = body;

    if (!mcpToken) {
      return NextResponse.json(
        { error: "缺少腾讯文档 MCP Token" },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: "缺少文件夹标题" },
        { status: 400 }
      );
    }

    const result = await createSpaceFolder(mcpToken, title, parentNodeID);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `创建文件夹失败：${message}` },
      { status: 500 }
    );
  }
}
