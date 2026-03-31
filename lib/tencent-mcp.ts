const MCP_BASE_URL = "https://docs.qq.com/openapi/mcp";

interface MCPRequest {
  jsonrpc: "2.0";
  id: string;
  method: string;
  params: Record<string, unknown>;
}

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

function createRequest(method: string, toolName: string, args: Record<string, unknown>): MCPRequest {
  return {
    jsonrpc: "2.0",
    id: `req_${Date.now()}`,
    method,
    params: {
      name: toolName,
      arguments: args,
    },
  };
}

async function callMCP(token: string, toolName: string, args: Record<string, unknown>): Promise<string> {
  const request = createRequest("tools/call", toolName, args);

  const response = await fetch(MCP_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`MCP request failed: ${response.status} ${response.statusText}`);
  }

  const data: MCPResponse = await response.json();

  if (data.error) {
    throw new Error(`MCP error: ${data.error.message} (code: ${data.error.code})`);
  }

  if (data.result?.isError) {
    const errorText = data.result.content?.[0]?.text || "Unknown MCP error";
    throw new Error(`MCP tool error: ${errorText}`);
  }

  return data.result?.content?.[0]?.text || "";
}

// 列出可用的 MCP 工具（用于调试）
export async function listMCPTools(token: string): Promise<string> {
  const request = {
    jsonrpc: "2.0" as const,
    id: `req_${Date.now()}`,
    method: "tools/list",
    params: {},
  };

  const response = await fetch(MCP_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`MCP request failed: ${response.status}`);
  }

  const data = await response.json();
  return JSON.stringify(data, null, 2);
}

export interface SpaceNode {
  nodeID: string;
  title: string;
  nodeType: string;
  url?: string;
  children?: SpaceNode[];
}

export interface SpaceInfo {
  spaceId: string;
  title: string;
  type?: string;
}

// 查询云盘（个人首页）根目录文件夹列表
export async function queryDriveFolders(token: string): Promise<SpaceNode[]> {
  const result = await callMCP(token, "manage.folder_list", {});
  try {
    const parsed = JSON.parse(result);
    const list = parsed.list || parsed || [];
    return list.map((item: Record<string, unknown>) => ({
      nodeID: (item.id as string) || (item.folder_id as string) || "",
      title: (item.title as string) || (item.name as string) || "",
      nodeType: item.is_folder || item.type === "folder" ? "folder" : "file",
      url: (item.url as string) || "",
    }));
  } catch {
    return [];
  }
}

// 查询云盘中某个文件夹的子文件夹列表
export async function queryDriveFolderChildren(token: string, folderId: string): Promise<SpaceNode[]> {
  const result = await callMCP(token, "manage.folder_list", { folder_id: folderId });
  try {
    const parsed = JSON.parse(result);
    const list = parsed.list || parsed || [];
    return list.map((item: Record<string, unknown>) => ({
      nodeID: (item.id as string) || (item.folder_id as string) || "",
      title: (item.title as string) || (item.name as string) || "",
      nodeType: item.is_folder || item.type === "folder" ? "folder" : "file",
      url: (item.url as string) || "",
    }));
  } catch {
    return [];
  }
}

// 查询空间列表
export async function querySpaceList(token: string): Promise<SpaceInfo[]> {
  const result = await callMCP(token, "query_space_list", {});
  try {
    const parsed = JSON.parse(result);
    const list = parsed.spaces || parsed.list || parsed || [];
    return list.map((item: Record<string, string>) => ({
      spaceId: item.space_id || item.spaceId || item.id || "",
      title: item.title || item.name || "",
      type: item.type || "",
    }));
  } catch {
    return [];
  }
}

// 查询空间内子节点
export async function querySpaceChildren(token: string, spaceId: string, nodeId?: string): Promise<SpaceNode[]> {
  const args: Record<string, unknown> = { space_id: spaceId };
  if (nodeId) args.node_id = nodeId;
  const result = await callMCP(token, "query_space_node", args);
  try {
    const parsed = JSON.parse(result);
    const children = parsed.children || parsed.nodes || parsed.list || parsed || [];
    return children.map((node: Record<string, string>) => ({
      nodeID: node.node_id || node.nodeID || node.id || "",
      title: node.title || node.name || "",
      nodeType: node.node_type || node.nodeType || node.type || "",
      url: node.url || "",
    }));
  } catch {
    return [];
  }
}

// 兼容旧接口 - 查询文件夹列表
export async function querySpaceNodes(token: string, spaceId?: string): Promise<SpaceNode[]> {
  if (spaceId) {
    return querySpaceChildren(token, spaceId);
  }
  return queryDriveFolders(token);
}

// 在个人首页创建文件夹 - 实际工具名: manage.create_file
export async function createSpaceFolder(
  token: string,
  title: string,
  parentNodeID?: string
): Promise<{ nodeID: string; url: string }> {
  const args: Record<string, unknown> = {
    title,
    file_type: "folder",
  };
  if (parentNodeID) args.parent_id = parentNodeID;

  const result = await callMCP(token, "manage.create_file", args);
  const parsed = JSON.parse(result);
  return {
    nodeID: parsed.file_id || parsed.nodeID || "",
    url: parsed.url || "",
  };
}

// 创建智能文档（云盘模式） - 先创建再移动到指定文件夹
// manage.move_file 参数: file_id + target_folder_id
export async function createSmartCanvasByMarkdown(
  token: string,
  title: string,
  markdown: string,
  parentNodeID?: string
): Promise<{ fileID: string; url: string; movedSuccess: boolean }> {
  const args: Record<string, unknown> = {
    title: title.substring(0, 36),
    mdx: markdown,
    content_format: "markdown",
  };

  const result = await callMCP(token, "create_smartcanvas_by_mdx", args);
  const parsed = JSON.parse(result);
  const fileID = parsed.file_id || parsed.fileID || "";
  const url = parsed.url || "";
  let movedSuccess = false;

  // 如果指定了父文件夹，使用 manage.move_file 移动
  if (parentNodeID && fileID) {
    try {
      await callMCP(token, "manage.move_file", {
        file_id: fileID,
        target_folder_id: parentNodeID,
      });
      movedSuccess = true;
    } catch (e) {
      console.warn("Failed to move file to target folder:", e);
    }
  }

  return { fileID, url, movedSuccess };
}

// 创建智能文档（空间模式） - 先创建再用 manage.move_file_to_space 移至空间
// manage.move_file_to_space 参数: file_id + space_id + target_parent_id(可选)
export async function createSpaceNodeDoc(
  token: string,
  title: string,
  markdown: string,
  spaceId: string,
  parentNodeID?: string
): Promise<{ fileID: string; url: string; spaceError?: string }> {
  // 先创建智能文档（默认创建在云盘）
  const args: Record<string, unknown> = {
    title: title.substring(0, 36),
    mdx: markdown,
    content_format: "markdown",
  };

  const result = await callMCP(token, "create_smartcanvas_by_mdx", args);
  const parsed = JSON.parse(result);
  const fileID = parsed.file_id || parsed.fileID || "";
  const url = parsed.url || "";

  if (!fileID) {
    return { fileID, url, spaceError: "文档创建失败，无 fileID" };
  }

  // 使用 manage.move_file_to_space 移动到空间
  try {
    const moveArgs: Record<string, unknown> = {
      file_id: fileID,
      space_id: spaceId,
    };
    if (parentNodeID) moveArgs.target_parent_id = parentNodeID;
    await callMCP(token, "manage.move_file_to_space", moveArgs);
    return { fileID, url };
  } catch (e) {
    const errMsg = e instanceof Error ? e.message : String(e);
    return {
      fileID,
      url,
      spaceError: `文档已创建但移至空间失败：${errMsg}`,
    };
  }
}

// 搜索文件 - 实际工具名: manage.search_file
export async function searchSpaceFiles(
  token: string,
  keyword: string
): Promise<Array<{ fileID: string; title: string; url: string }>> {
  const result = await callMCP(token, "manage.search_file", { search_key: keyword });
  try {
    const parsed = JSON.parse(result);
    // 返回格式为 { list: [...] }，映射字段名
    const list = parsed.list || parsed.files || parsed || [];
    return list.map((item: Record<string, string>) => ({
      fileID: item.file_id || item.fileID || item.id || "",
      title: item.title || "",
      url: item.url || "",
    }));
  } catch {
    return [];
  }
}
