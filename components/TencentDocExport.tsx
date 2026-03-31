"use client";

import { useState, useCallback } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileUp, Folder, FolderPlus, Check, ExternalLink, Loader2,
  FileText, AlertCircle, ChevronRight, LayoutGrid, HardDrive,
} from "lucide-react";

interface SpaceNode {
  nodeID: string;
  title: string;
  nodeType: string;
  url?: string;
}

interface SpaceInfo {
  spaceId: string;
  title: string;
  type?: string;
}

interface BreadcrumbItem {
  id: string;
  title: string;
  type: "root" | "folder" | "space";
}

interface TencentDocExportProps {
  mcpToken: string;
  onExport: (parentNodeID?: string, targetType?: string, spaceId?: string) => Promise<{ url: string; fileID: string } | null>;
  disabled?: boolean;
}

export default function TencentDocExport({ mcpToken, onExport, disabled }: TencentDocExportProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [activeTab, setActiveTab] = useState<"drive" | "spaces">("drive");
  const [driveFolders, setDriveFolders] = useState<SpaceNode[]>([]);
  const [driveBreadcrumbs, setDriveBreadcrumbs] = useState<BreadcrumbItem[]>([{ id: "root", title: "云盘", type: "root" }]);
  const [spaceList, setSpaceList] = useState<SpaceInfo[]>([]);
  const [spaceNodes, setSpaceNodes] = useState<SpaceNode[]>([]);
  const [currentSpaceId, setCurrentSpaceId] = useState<string | undefined>();
  const [spaceBreadcrumbs, setSpaceBreadcrumbs] = useState<BreadcrumbItem[]>([{ id: "root", title: "空间列表", type: "root" }]);
  const [selectedNode, setSelectedNode] = useState<string | undefined>();
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("AI拆文库");
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [exportResult, setExportResult] = useState<{ url: string; fileID: string } | null>(null);
  const [error, setError] = useState("");

  const loadDriveFolders = useCallback(async (folderId?: string) => {
    if (!mcpToken) { setError("请先在设置页配置腾讯文档 MCP Token"); return; }
    setLoadingList(true); setError("");
    try {
      const body: Record<string, string> = { mcpToken };
      if (folderId && folderId !== "root") { body.mode = "drive_children"; body.folderId = folderId; } else { body.mode = "drive"; }
      const res = await fetch("/api/tencent-doc/spaces", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) { setDriveFolders(data.nodes || []); } else { setError(data.error || "加载文件夹失败"); }
    } catch { setError("网络请求失败"); } finally { setLoadingList(false); }
  }, [mcpToken]);

  const loadSpaceList = useCallback(async () => {
    if (!mcpToken) { setError("请先在设置页配置腾讯文档 MCP Token"); return; }
    setLoadingList(true); setError("");
    try {
      const res = await fetch("/api/tencent-doc/spaces", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mcpToken, mode: "spaces" }) });
      const data = await res.json();
      if (data.success) { setSpaceList(data.spaces || []); } else { setError(data.error || "加载空间列表失败"); }
    } catch { setError("网络请求失败"); } finally { setLoadingList(false); }
  }, [mcpToken]);

  const loadSpaceChildren = useCallback(async (spaceId: string, nodeId?: string) => {
    if (!mcpToken) return;
    setLoadingList(true); setError("");
    try {
      const body: Record<string, string> = { mcpToken, mode: "space_children", spaceId };
      if (nodeId) body.nodeId = nodeId;
      const res = await fetch("/api/tencent-doc/spaces", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) { setSpaceNodes(data.nodes || []); } else { setError(data.error || "加载空间内容失败"); }
    } catch { setError("网络请求失败"); } finally { setLoadingList(false); }
  }, [mcpToken]);

  function handleTabChange(tab: string) {
    const t = tab as "drive" | "spaces";
    setActiveTab(t); setSelectedNode(undefined); setShowNewFolder(false); setError("");
    if (t === "drive") { setDriveBreadcrumbs([{ id: "root", title: "云盘", type: "root" }]); loadDriveFolders(); }
    else { setCurrentSpaceId(undefined); setSpaceBreadcrumbs([{ id: "root", title: "空间列表", type: "root" }]); loadSpaceList(); }
  }

  function handleDriveFolderEnter(f: SpaceNode) {
    setDriveBreadcrumbs(p => [...p, { id: f.nodeID, title: f.title, type: "folder" }]);
    setSelectedNode(undefined); loadDriveFolders(f.nodeID);
  }

  function handleDriveBreadcrumbClick(idx: number) {
    const nb = driveBreadcrumbs.slice(0, idx + 1); setDriveBreadcrumbs(nb); setSelectedNode(undefined);
    const tid = nb[nb.length - 1].id; loadDriveFolders(tid === "root" ? undefined : tid);
  }

  function handleSpaceEnter(s: SpaceInfo) {
    setCurrentSpaceId(s.spaceId);
    setSpaceBreadcrumbs([{ id: "root", title: "空间列表", type: "root" }, { id: s.spaceId, title: s.title, type: "space" }]);
    setSelectedNode(undefined); loadSpaceChildren(s.spaceId);
  }

  function handleSpaceNodeEnter(n: SpaceNode) {
    if (!currentSpaceId) return;
    setSpaceBreadcrumbs(p => [...p, { id: n.nodeID, title: n.title, type: "folder" }]);
    setSelectedNode(undefined); loadSpaceChildren(currentSpaceId, n.nodeID);
  }

  function handleSpaceBreadcrumbClick(idx: number) {
    const nb = spaceBreadcrumbs.slice(0, idx + 1); setSpaceBreadcrumbs(nb); setSelectedNode(undefined);
    const t = nb[nb.length - 1];
    if (t.id === "root") { setCurrentSpaceId(undefined); loadSpaceList(); }
    else if (t.type === "space") { setCurrentSpaceId(t.id); loadSpaceChildren(t.id); }
    else if (currentSpaceId) { loadSpaceChildren(currentSpaceId, t.id); }
  }

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return;
    setCreatingFolder(true); setError("");
    try {
      const cid = driveBreadcrumbs[driveBreadcrumbs.length - 1]?.id;
      const res = await fetch("/api/tencent-doc/folder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mcpToken, title: newFolderName.trim(), parentNodeID: cid !== "root" ? cid : undefined }) });
      const data = await res.json();
      if (data.success) { setSelectedNode(data.nodeID); setShowNewFolder(false); setDriveFolders(p => [{ nodeID: data.nodeID, title: newFolderName.trim(), nodeType: "folder" }, ...p]); }
      else { setError(data.error || "创建文件夹失败"); }
    } catch { setError("网络请求失败"); } finally { setCreatingFolder(false); }
  }

  async function handleExport() {
    setLoading(true); setError("");
    try {
      if (activeTab === "spaces" && currentSpaceId) {
        const r = await onExport(selectedNode, "space", currentSpaceId);
        if (r) setExportResult(r);
      } else {
        const tid = selectedNode || (driveBreadcrumbs.length > 1 ? driveBreadcrumbs[driveBreadcrumbs.length - 1].id : undefined);
        const r = await onExport(tid !== "root" ? tid : undefined, "drive");
        if (r) setExportResult(r);
      }
    } catch (e) { setError(e instanceof Error ? e.message : "导出失败"); } finally { setLoading(false); }
  }

  function handleOpen(isOpen: boolean) {
    setOpen(isOpen);
    if (isOpen) {
      setExportResult(null); setError(""); setSelectedNode(undefined); setActiveTab("drive");
      setDriveBreadcrumbs([{ id: "root", title: "云盘", type: "root" }]);
      setSpaceBreadcrumbs([{ id: "root", title: "空间列表", type: "root" }]);
      setCurrentSpaceId(undefined); loadDriveFolders();
    }
  }

  const isFolder = (n: SpaceNode) => ["folder", "wiki_folder", "dir"].includes(n.nodeType);

  if (!mcpToken) {
    return (<Button variant="outline" size="sm" disabled className="gap-1.5 text-slate-400"><FileUp className="w-3.5 h-3.5" />请先配置 MCP Token</Button>);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled} className="gap-1.5 border-sky-200 text-sky-700 hover:bg-sky-50">
          <FileUp className="w-3.5 h-3.5" />一键生成腾讯文档
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-slate-800">导出至腾讯文档</DialogTitle>
        </DialogHeader>
        {exportResult ? (
          <div className="py-4 space-y-4">
            <div className="flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center"><Check className="w-6 h-6 text-emerald-600" /></div>
            </div>
            <p className="text-center text-sm text-slate-600">智能文档创建成功！</p>
            <Card className="border border-gray-200 shadow-none">
              <a href={exportResult.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 hover:bg-slate-50 transition-colors duration-200">
                <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center flex-shrink-0"><FileText className="w-5 h-5 text-sky-600" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">AI 拆解报告</p>
                  <p className="text-xs text-slate-400">腾讯文档 · 智能文档</p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400" />
              </a>
            </Card>
          </div>
        ) : (
          <div className="py-2 space-y-4">
            <p className="text-sm text-slate-500">选择保存位置：</p>
            <Tabs value={activeTab} onValueChange={handleTabChange}>
              <TabsList className="grid w-full grid-cols-2 h-9">
                <TabsTrigger value="drive" className="text-xs gap-1.5"><HardDrive className="w-3.5 h-3.5" />云盘</TabsTrigger>
                <TabsTrigger value="spaces" className="text-xs gap-1.5"><LayoutGrid className="w-3.5 h-3.5" />空间</TabsTrigger>
              </TabsList>
            </Tabs>
            {error && (<div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 rounded-md px-3 py-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>)}
            {loadingList ? (
              <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : activeTab === "drive" ? (
              <div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mb-2 flex-wrap">
                  {driveBreadcrumbs.map((item, idx) => (
                    <span key={item.id} className="flex items-center gap-1">
                      {idx > 0 && <ChevronRight className="w-3 h-3 text-slate-300" />}
                      <button onClick={() => handleDriveBreadcrumbClick(idx)} className={`hover:text-sky-600 transition-colors ${idx === driveBreadcrumbs.length - 1 ? "text-slate-700 font-medium" : "text-slate-400 hover:underline"}`}>{item.title}</button>
                    </span>
                  ))}
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {driveFolders.length === 0 && <p className="text-xs text-slate-400 text-center py-4">暂无文件夹</p>}
                  {driveFolders.map(node => (
                    <div key={node.nodeID} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md cursor-pointer transition-colors duration-200 group ${selectedNode === node.nodeID ? "bg-sky-50 border border-sky-200" : "hover:bg-slate-50 border border-transparent"}`}>
                      <div className="flex items-center gap-2.5 flex-1 min-w-0" onClick={() => setSelectedNode(node.nodeID)}>
                        <Folder className={`w-4 h-4 flex-shrink-0 ${selectedNode === node.nodeID ? "text-sky-500" : "text-amber-400"}`} />
                        <span className="text-sm text-slate-700 truncate">{node.title}</span>
                        {selectedNode === node.nodeID && <Check className="w-3.5 h-3.5 text-sky-500 ml-auto flex-shrink-0" />}
                      </div>
                      {isFolder(node) && (
                        <button onClick={e => { e.stopPropagation(); handleDriveFolderEnter(node); }} className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 rounded transition-all" title="进入文件夹"><ChevronRight className="w-3.5 h-3.5 text-slate-400" /></button>
                      )}
                    </div>
                  ))}
                  {showNewFolder ? (
                    <div className="flex items-center gap-2 px-3 py-2">
                      <FolderPlus className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <Input value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="文件夹名称" className="h-8 text-sm" autoFocus onKeyDown={e => e.key === "Enter" && handleCreateFolder()} />
                      <Button size="sm" onClick={handleCreateFolder} disabled={creatingFolder} className="h-8 px-3">{creatingFolder ? <Loader2 className="w-3 h-3 animate-spin" /> : "创建"}</Button>
                    </div>
                  ) : (
                    <div onClick={() => setShowNewFolder(true)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-md cursor-pointer hover:bg-slate-50 transition-colors duration-200 border border-dashed border-gray-200">
                      <FolderPlus className="w-4 h-4 text-slate-400" /><span className="text-sm text-slate-500">新建文件夹</span>
                    </div>
                  )}
                </div>
              </div>
            ) : !currentSpaceId ? (
              <div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mb-2"><span className="text-slate-700 font-medium">空间列表</span></div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {spaceList.length === 0 && <p className="text-xs text-slate-400 text-center py-4">暂无空间</p>}
                  {spaceList.map(space => (
                    <div key={space.spaceId} onClick={() => handleSpaceEnter(space)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-md cursor-pointer hover:bg-slate-50 border border-transparent transition-colors duration-200 group">
                      <LayoutGrid className="w-4 h-4 flex-shrink-0 text-violet-400" />
                      <span className="text-sm text-slate-700 truncate flex-1">{space.title}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mb-2 flex-wrap">
                  {spaceBreadcrumbs.map((item, idx) => (
                    <span key={item.id} className="flex items-center gap-1">
                      {idx > 0 && <ChevronRight className="w-3 h-3 text-slate-300" />}
                      <button onClick={() => handleSpaceBreadcrumbClick(idx)} className={`hover:text-sky-600 transition-colors ${idx === spaceBreadcrumbs.length - 1 ? "text-slate-700 font-medium" : "text-slate-400 hover:underline"}`}>{item.title}</button>
                    </span>
                  ))}
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {spaceNodes.length === 0 && <p className="text-xs text-slate-400 text-center py-4">该空间为空，可直接导出到此空间</p>}
                  {spaceNodes.map(node => (
                    <div key={node.nodeID} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md cursor-pointer transition-colors duration-200 group ${selectedNode === node.nodeID ? "bg-sky-50 border border-sky-200" : "hover:bg-slate-50 border border-transparent"}`}>
                      <div className="flex items-center gap-2.5 flex-1 min-w-0" onClick={() => setSelectedNode(node.nodeID)}>
                        <Folder className={`w-4 h-4 flex-shrink-0 ${selectedNode === node.nodeID ? "text-sky-500" : "text-amber-400"}`} />
                        <span className="text-sm text-slate-700 truncate">{node.title}</span>
                        {selectedNode === node.nodeID && <Check className="w-3.5 h-3.5 text-sky-500 ml-auto flex-shrink-0" />}
                      </div>
                      {isFolder(node) && (
                        <button onClick={e => { e.stopPropagation(); handleSpaceNodeEnter(node); }} className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 rounded transition-all" title="进入文件夹"><ChevronRight className="w-3.5 h-3.5 text-slate-400" /></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>取消</Button>
              <Button size="sm" onClick={handleExport} disabled={loading || (activeTab === "spaces" && !currentSpaceId)} className="gap-1.5 bg-sky-600 hover:bg-sky-700 text-white">
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />}
                {loading ? "正在创建..." : "确认导出"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
