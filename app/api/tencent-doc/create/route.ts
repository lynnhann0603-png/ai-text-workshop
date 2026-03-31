import { NextRequest, NextResponse } from "next/server";
import { createSmartCanvasByMarkdown, createSpaceNodeDoc } from "@/lib/tencent-mcp";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mcpToken, title, markdown, parentNodeID, targetType, spaceId } = body;

    if (!mcpToken) {
      return NextResponse.json(
        { error: "缺少腾讯文档 MCP Token" },
        { status: 400 }
      );
    }

    if (!title || !markdown) {
      return NextResponse.json(
        { error: "缺少文档标题或内容" },
        { status: 400 }
      );
    }

    if (targetType === "space" && spaceId) {
      // 空间模式：在空间内创建文档
      const result = await createSpaceNodeDoc(
        mcpToken,
        title,
        markdown,
        spaceId,
        parentNodeID
      );
      return NextResponse.json({
        success: true,
        fileID: result.fileID,
        url: result.url,
        spaceError: result.spaceError || null,
      });
    }

    // 云盘模式：创建后移动到指定文件夹
    const result = await createSmartCanvasByMarkdown(
      mcpToken,
      title,
      markdown,
      parentNodeID
    );

    return NextResponse.json({
      success: true,
      fileID: result.fileID,
      url: result.url,
      movedSuccess: result.movedSuccess,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `创建智能文档失败：${message}` },
      { status: 500 }
    );
  }
}
