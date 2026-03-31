import { NextRequest, NextResponse } from "next/server";
import {
  queryDriveFolders,
  queryDriveFolderChildren,
  querySpaceList,
  querySpaceChildren,
} from "@/lib/tencent-mcp";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mcpToken, mode, spaceId, folderId, nodeId } = body;

    if (!mcpToken) {
      return NextResponse.json(
        { error: "缺少腾讯文档 MCP Token，请在设置页配置" },
        { status: 400 }
      );
    }

    // mode: "drive" 云盘模式, "spaces" 空间列表模式, "space_children" 空间内子节点
    if (mode === "spaces") {
      // 获取空间列表
      const spaces = await querySpaceList(mcpToken);
      return NextResponse.json({ success: true, spaces });
    }

    if (mode === "space_children" && spaceId) {
      // 获取空间内子节点
      const nodes = await querySpaceChildren(mcpToken, spaceId, nodeId);
      return NextResponse.json({ success: true, nodes });
    }

    if (mode === "drive_children" && folderId) {
      // 获取云盘子文件夹
      const nodes = await queryDriveFolderChildren(mcpToken, folderId);
      return NextResponse.json({ success: true, nodes });
    }

    // 默认：云盘根目录文件夹列表
    const nodes = await queryDriveFolders(mcpToken);
    return NextResponse.json({ success: true, nodes });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `查询失败：${message}` },
      { status: 500 }
    );
  }
}
