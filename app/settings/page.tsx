"use client";

import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/toast";
import {
  ArrowLeft,
  Key,
  FileText,
  Eye,
  EyeOff,
  ExternalLink,
  CheckCircle2,
  BookOpenText,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function SettingsPage() {
  const { geminiApiKey, setGeminiApiKey, mcpToken, setMcpToken } =
    useAppStore();

  const [showApiKey, setShowApiKey] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const { toast } = useToast();

  function handleSave() {
    toast({
      title: "设置已保存",
      description: "所有密钥仅保存在浏览器本地存储中",
    });
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="h-14 border-b border-gray-200 flex items-center px-6 gap-3">
        <Link href="/">
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
        </Link>
        <div className="w-px h-5 bg-gray-200" />
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-slate-700 to-slate-900 rounded flex items-center justify-center">
            <BookOpenText className="w-3 h-3 text-white" />
          </div>
          <span className="text-sm font-medium text-slate-700">设置</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto py-10 px-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-1">API 配置</h2>
        <p className="text-sm text-slate-500 mb-8">
          配置 AI 服务和腾讯文档集成所需的密钥
        </p>

        {/* Gemini API Key */}
        <Card className="border border-gray-200 shadow-none mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Key className="w-4 h-4 text-slate-500" />
              Gemini API Key
              {geminiApiKey && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-slate-500">
              用于 AI 拆解（Gemini 3.1 Pro）和图片 OCR 识别（Gemini 2.0 Flash）。
            </p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type={showApiKey ? "text" : "password"}
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showApiKey ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-sky-600 hover:text-sky-700"
            >
              前往 Google AI Studio 获取 API Key
              <ExternalLink className="w-3 h-3" />
            </a>
          </CardContent>
        </Card>

        {/* MCP Token */}
        <Card className="border border-gray-200 shadow-none mb-8">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-500" />
              腾讯文档 MCP Token
              {mcpToken && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-slate-500">
              用于将拆解报告导出为腾讯文档，以及从「拆文收件箱」获取文档。
            </p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type={showToken ? "text" : "password"}
                  value={mcpToken}
                  onChange={(e) => setMcpToken(e.target.value)}
                  placeholder="粘贴 MCP Token..."
                  className="pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showToken ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="bg-slate-50 rounded-md px-3 py-2.5 text-xs text-slate-600 space-y-1">
              <p className="font-medium text-slate-700">如何获取 MCP Token：</p>
              <ol className="list-decimal list-inside space-y-0.5 text-slate-500">
                <li>
                  打开{" "}
                  <a
                    href="https://docs.qq.com/desktop/wikispace"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:text-sky-700 underline"
                  >
                    腾讯文档空间列表
                  </a>
                </li>
                <li>选择一个空间，点击右上角 ≡ 菜单</li>
                <li>选择「使用 MCP」→「获取 MCP Token」</li>
                <li>复制 Token 粘贴到上方输入框</li>
              </ol>
              <p className="text-slate-400 mt-1">
                * 需要腾讯文档超级会员或超级会员 Plus
              </p>
            </div>
          </CardContent>
        </Card>

        <Separator className="my-6" />

        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            className="gap-1.5 bg-slate-900 hover:bg-slate-800 text-white"
          >
            保存设置
          </Button>
        </div>

        <p className="text-xs text-slate-400 mt-4 text-center">
          所有密钥仅保存在浏览器本地存储中，不会上传至服务器
        </p>
      </main>
    </div>
  );
}
