"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FileText, Sparkles, AlertCircle } from "lucide-react";

interface TextImporterProps {
  onSubmit: (text: string) => void;
  isLoading?: boolean;
}

export default function TextImporter({ onSubmit, isLoading }: TextImporterProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const charCount = text.trim().length;

  function handleSubmit() {
    if (charCount < 100) {
      setError("请至少输入 100 字以上的小说内容");
      return;
    }
    setError("");
    onSubmit(text.trim());
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="relative">
        <Textarea
          placeholder="将小说全文粘贴到这里...&#10;&#10;支持任意长度的短篇或中篇小说文本，AI 将自动进行结构化拆解分析。"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError("");
          }}
          className="min-h-[320px] resize-none border-gray-200 bg-white text-slate-800 text-[15px] leading-relaxed placeholder:text-slate-400 focus:border-slate-300 focus:ring-slate-200 rounded-lg p-5"
          disabled={isLoading}
        />
        <div className="absolute bottom-3 right-3 text-xs text-slate-400">
          {charCount > 0 && `${charCount.toLocaleString()} 字`}
        </div>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-sm text-red-500">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <FileText className="w-4 h-4" />
          <span>粘贴小说全文，或通过浏览器插件自动导入</span>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={isLoading || charCount < 10}
          className="gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6"
        >
          <Sparkles className="w-4 h-4" />
          {isLoading ? "正在导入..." : "开始拆解"}
        </Button>
      </div>
    </div>
  );
}
