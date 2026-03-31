import { NextRequest, NextResponse } from "next/server";

const MCP_BASE_URL = "https://docs.qq.com/openapi/mcp";

interface MCPResponse {
  jsonrpc: "2.0";
  id: string;
  result?: {
    content?: Array<{ type: string; text: string }>;
    isError?: boolean;
  };
  error?: {
    code: number;
    message: string;
  };
}

async function callMCP(
  token: string,
  toolName: string,
  args: Record<string, unknown>
): Promise<string> {
  const response = await fetch(MCP_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: `req_${Date.now()}`,
      method: "tools/call",
      params: {
        name: toolName,
        arguments: args,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`MCP 请求失败: ${response.status} ${response.statusText}`);
  }

  const data: MCPResponse = await response.json();

  if (data.error) {
    throw new Error(`MCP 错误: ${data.error.message}`);
  }

  if (data.result?.isError) {
    const errorText = data.result.content?.[0]?.text || "未知 MCP 错误";
    throw new Error(`MCP 工具错误: ${errorText}`);
  }

  return data.result?.content?.[0]?.text || "";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mcpToken } = body;

    if (!mcpToken || typeof mcpToken !== "string") {
      return NextResponse.json(
        { error: "缺少腾讯文档 MCP Token，请在设置页配置" },
        { status: 400 }
      );
    }

    // Step 1: Search for "拆文收件箱" folder
    const searchResult = await callMCP(mcpToken, "manage.search_file", {
      search_key: "拆文收件箱",
    });

    let files: Array<{
      fileID: string;
      title: string;
      url?: string;
      updateTime?: string;
      type?: string;
    }> = [];

    try {
      const parsed = JSON.parse(searchResult);
      const list = parsed.list || parsed.files || parsed || [];
      files = list.map((item: Record<string, string>) => ({
        fileID: item.file_id || item.fileID || item.id || "",
        title: item.title || "",
        url: item.url || "",
      }));
    } catch {
      return NextResponse.json(
        { error: "搜索腾讯文档失败，请检查 MCP Token 是否有效" },
        { status: 500 }
      );
    }

    if (files.length === 0) {
      return NextResponse.json(
        {
          error:
            '未找到"拆文收件箱"相关文档。请在腾讯文档空间中创建一个名为"拆文收件箱"的文件夹，并在其中放入要拆解的小说文档。',
        },
        { status: 404 }
      );
    }

    // Step 2: Get the most recent document (first result from search)
    const latestDoc = files[0];

    // Step 3: Read document content
    const content = await callMCP(mcpToken, "get_content", {
      file_id: latestDoc.fileID,
    });

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: `文档 "${latestDoc.title}" 内容为空` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      text: content.trim(),
      docTitle: latestDoc.title,
      docUrl: latestDoc.url || "",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Inbox fetch error:", message);
    return NextResponse.json(
      { error: `从腾讯文档获取失败：${message}` },
      { status: 500 }
    );
  }
}
