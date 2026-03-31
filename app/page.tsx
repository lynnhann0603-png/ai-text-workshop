"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import UniversalInput from "@/components/UniversalInput";
import HistoryList from "@/components/HistoryList";
import { Settings, BookOpenText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import Link from "next/link";
import type { ProcessedImage } from "@/lib/image-utils";

export default function HomePage() {
  const router = useRouter();
  const {
    setOriginalText,
    setDeconstructionResult,
    setRegenerationResult,
    setOcrSource,
    setIsOcrProcessing,
    history,
    removeHistoryItem,
    clearHistory,
    geminiApiKey,
    mcpToken,
  } = useAppStore();

  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSubmitText(text: string) {
    setOriginalText(text);
    setDeconstructionResult(null);
    setRegenerationResult(null);
    setOcrSource(false);
    router.push("/workspace");
  }

  async function handleSubmitImages(images: ProcessedImage[]) {
    if (!geminiApiKey) {
      toast({
        title: "请先配置 API Key",
        description: "前往设置页配置 Gemini API Key",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setIsOcrProcessing(true);

    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: geminiApiKey,
          images: images.map((img) => ({
            base64: img.base64,
            mimeType: img.mimeType,
          })),
        }),
      });

      const data = await res.json();

      if (data.success && data.text) {
        setOriginalText(data.text);
        setDeconstructionResult(null);
        setRegenerationResult(null);
        setOcrSource(true);
        toast({
          title: "文字提取完成",
          description: `从 ${data.imageCount} 张截图中提取了 ${data.text.length.toLocaleString()} 字`,
        });
        router.push("/workspace");
      } else {
        toast({
          title: "识别失败",
          description: data.error || "未能从图片中提取文字",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("OCR error:", error);
      toast({
        title: "网络请求失败",
        description: "请检查网络连接后重试",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setIsOcrProcessing(false);
    }
  }

  async function handleFetchInbox() {
    if (!mcpToken) {
      toast({
        title: "请先配置 MCP Token",
        description: "前往设置页配置腾讯文档 MCP Token",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/tencent-doc/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mcpToken }),
      });

      const data = await res.json();

      if (data.success && data.text) {
        setOriginalText(data.text);
        setDeconstructionResult(null);
        setRegenerationResult(null);
        setOcrSource(false);
        toast({
          title: "文档获取成功",
          description: `已导入「${data.docTitle}」，共 ${data.text.length.toLocaleString()} 字`,
        });
        router.push("/workspace");
      } else {
        toast({
          title: "获取失败",
          description: data.error || "未能从腾讯文档获取内容",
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
      setIsSubmitting(false);
    }
  }

  function handleSelectHistory(item: (typeof history)[0]) {
    setOriginalText(item.originalText);
    setDeconstructionResult(item.result);
    setRegenerationResult(item.regeneration);
    setOcrSource(false);
    router.push("/workspace");
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="h-14 border-b border-gray-200 flex items-center justify-between px-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-900 rounded-lg flex items-center justify-center">
            <BookOpenText className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-sm font-semibold text-slate-800 tracking-tight">
            AI 拆文工作台
          </h1>
        </div>
        <Link href="/settings">
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-500 hover:text-slate-700"
          >
            <Settings className="w-4 h-4 mr-1.5" />
            设置
          </Button>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center pt-16 pb-16 px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-semibold text-slate-800 mb-3">
            短篇小说拆解与重构
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            粘贴小说全文或截图，AI 将按照知乎爆款「三片雪花法」与「7维度拆解表」进行深度分析，
            绘制情绪曲线，支持同频道创意重构。
          </p>
        </div>

        {!geminiApiKey && (
          <div className="w-full max-w-3xl mx-auto mb-6">
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-center gap-2 text-sm text-amber-800">
              <Settings className="w-4 h-4 flex-shrink-0" />
              <span>
                请先前往{" "}
                <Link href="/settings" className="underline font-medium">
                  设置页
                </Link>{" "}
                配置 Gemini API Key
              </span>
            </div>
          </div>
        )}

        <UniversalInput
          onSubmitText={handleSubmitText}
          onSubmitImages={handleSubmitImages}
          onFetchInbox={handleFetchInbox}
          isLoading={isSubmitting}
          showInbox={!!mcpToken}
        />

        <HistoryList
          history={history}
          onSelect={handleSelectHistory}
          onDelete={removeHistoryItem}
          onClear={clearHistory}
        />
      </main>
    </div>
  );
}
