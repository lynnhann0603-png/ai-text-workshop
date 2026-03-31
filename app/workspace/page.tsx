"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import OriginalReader from "@/components/OriginalReader";
import DeconstructionTabs from "@/components/DeconstructionTabs";
import CreativeRegen from "@/components/CreativeRegen";
import TencentDocExport from "@/components/TencentDocExport";
import DocSuccessCard from "@/components/DocSuccessCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ArrowLeft, BookOpenText, Settings, Sparkles, Loader2 } from "lucide-react";
import Link from "next/link";
import { deconstructionToMarkdown, regenerationToMarkdown } from "@/lib/markdown-export";

export default function WorkspacePage() {
  const router = useRouter();
  const {
    originalText,
    setOriginalText,
    ocrSource,
    setOcrSource,
    deconstructionResult,
    regenerationResult,
    isDeconstructing,
    isRegenerating,
    setDeconstructionResult,
    setRegenerationResult,
    setIsDeconstructing,
    setIsRegenerating,
    geminiApiKey,
    mcpToken,
    addHistoryItem,
  } = useAppStore();

  const { toast } = useToast();
  const [docUrl, setDocUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!originalText) {
      router.push("/");
    }
  }, [originalText, router]);

  async function handleDeconstruct() {
    if (!geminiApiKey) {
      toast({
        title: "请先配置 API Key",
        description: "前往设置页配置 Gemini API Key",
        variant: "destructive",
      });
      return;
    }

    setIsDeconstructing(true);
    setDeconstructionResult(null);
    setRegenerationResult(null);
    setDocUrl(null);

    try {
      const res = await fetch("/api/deconstruct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: originalText, apiKey: geminiApiKey }),
      });

      const data = await res.json();

      if (data.success && data.result) {
        setDeconstructionResult(data.result);
        setOcrSource(false); // Clear OCR flag after successful deconstruction

        addHistoryItem({
          id: `h_${Date.now()}`,
          title:
            data.result.deconstruction_table.basic_info?.substring(0, 50) ||
            "未命名拆解",
          createdAt: new Date().toISOString(),
          originalText,
          result: data.result,
          regeneration: null,
        });

        toast({
          title: "拆解完成",
          description: "7维度表格、三片雪花和情绪曲线已生成",
        });
      } else {
        toast({
          title: "拆解失败",
          description: data.error || "AI 拆解返回异常",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "网络请求失败",
        description: "请检查网络连接后重试",
        variant: "destructive",
      });
    } finally {
      setIsDeconstructing(false);
    }
  }

  async function handleRegenerate() {
    if (!geminiApiKey || !deconstructionResult) return;

    setIsRegenerating(true);

    try {
      const { three_snowflakes, deconstruction_table } = deconstructionResult;
      const res = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: geminiApiKey,
          snowflakes: three_snowflakes,
          characters: deconstruction_table.characters,
          pacing: deconstruction_table.pacing,
          analysis: deconstruction_table.analysis,
        }),
      });

      const data = await res.json();

      if (data.success && data.result) {
        setRegenerationResult(data.result);
        toast({ title: "创意重构完成", description: "已生成 3 个替代大纲" });
      } else {
        toast({
          title: "重构失败",
          description: data.error || "AI 重构返回异常",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "网络请求失败",
        description: "请检查网络连接后重试",
        variant: "destructive",
      });
    } finally {
      setIsRegenerating(false);
    }
  }

  async function handleExportDoc(
    parentNodeID?: string,
    targetType?: string,
    spaceId?: string
  ): Promise<{ url: string; fileID: string } | null> {
    if (!deconstructionResult) return null;

    let markdown = deconstructionToMarkdown(deconstructionResult, originalText);

    if (regenerationResult) {
      markdown += "\n\n---\n\n" + regenerationToMarkdown(regenerationResult);
    }

    const title = `拆解报告 - ${
      deconstructionResult.deconstruction_table.basic_info?.substring(0, 28) ||
      "AI拆文"
    }`.substring(0, 36);

    const res = await fetch("/api/tencent-doc/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mcpToken,
        title,
        markdown,
        parentNodeID,
        targetType: targetType || "drive",
        spaceId,
      }),
    });

    const data = await res.json();

    if (data.success && data.url) {
      setDocUrl(data.url);
      if (data.spaceError) {
        // 文档创建成功但移至空间失败
        toast({
          title: "文档已创建（未移至空间）",
          description: data.spaceError.substring(0, 100),
          variant: "destructive",
        });
      } else if (data.movedSuccess === false && parentNodeID && targetType !== "space") {
        toast({
          title: "文档已创建（未移至指定文件夹）",
          description: "文档创建成功但移动到目标文件夹失败，文档位于云盘根目录",
          variant: "destructive",
        });
      } else {
        const location = targetType === "space" ? "指定空间" : parentNodeID ? "指定文件夹" : "";
        toast({ title: "导出成功", description: `拆解报告已导出至腾讯文档${location ? `（${location}）` : ""}` });
      }
      return { url: data.url, fileID: data.fileID };
    } else {
      toast({
        title: "导出失败",
        description: data.error || "导出腾讯文档失败",
        variant: "destructive",
      });
      throw new Error(data.error || "导出失败");
    }
  }

  // Handle OCR text edits
  function handleOcrTextChange(newText: string) {
    setOriginalText(newText);
  }

  // Handle OCR confirm → trigger deconstruction
  function handleOcrConfirm() {
    handleDeconstruct();
  }

  if (!originalText) return null;

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="h-14 border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/")}
            className="text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
          <div className="w-px h-5 bg-gray-200" />
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-slate-700 to-slate-900 rounded flex items-center justify-center">
              <BookOpenText className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-medium text-slate-700">拆解工作台</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Show deconstruct button only when not in OCR-confirm mode and no result yet */}
          {!ocrSource && !deconstructionResult && !isDeconstructing && (
            <Button
              onClick={handleDeconstruct}
              size="sm"
              className="gap-1.5 bg-slate-900 hover:bg-slate-800 text-white"
            >
              <Sparkles className="w-3.5 h-3.5" />
              开始拆解
            </Button>
          )}

          {isDeconstructing && (
            <Button size="sm" disabled className="gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              拆解中...
            </Button>
          )}

          {deconstructionResult && (
            <TencentDocExport
              mcpToken={mcpToken}
              onExport={handleExportDoc}
              disabled={!deconstructionResult}
            />
          )}

          <Link href="/settings">
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-500 hover:text-slate-700"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Split View */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <ResizablePanelGroup orientation="horizontal" className="h-full">
          {/* Left: Original Reader */}
          <ResizablePanel defaultSize="40" minSize="20" maxSize="65">
            <div className="h-full overflow-auto">
              <OriginalReader
                text={originalText}
                editable={ocrSource}
                ocrSource={ocrSource}
                onTextChange={handleOcrTextChange}
                onConfirm={handleOcrConfirm}
              />
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Right: Deconstruction Report */}
          <ResizablePanel defaultSize="60" minSize="30">
            <div className="h-full flex flex-col overflow-hidden">
              <div className="flex-1 min-h-0">
                <DeconstructionTabs
                  result={deconstructionResult}
                  isLoading={isDeconstructing}
                />
              </div>

              {/* Creative Regen & Doc Export */}
              {deconstructionResult && (
                <ScrollArea className="max-h-[40vh] border-t border-gray-200">
                  <div className="p-6">
                    <CreativeRegen
                      result={regenerationResult}
                      isLoading={isRegenerating}
                      onGenerate={handleRegenerate}
                      disabled={!deconstructionResult}
                    />

                    {docUrl && (
                      <DocSuccessCard url={docUrl} title="AI 拆解报告" />
                    )}
                  </div>
                </ScrollArea>
              )}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
