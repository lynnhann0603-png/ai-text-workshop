"use client";

import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Pencil, Check, RotateCcw } from "lucide-react";

interface OriginalReaderProps {
  text: string;
  editable?: boolean;
  ocrSource?: boolean;
  onTextChange?: (text: string) => void;
  onConfirm?: () => void;
}

export default function OriginalReader({
  text,
  editable = false,
  ocrSource = false,
  onTextChange,
  onConfirm,
}: OriginalReaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(text);

  useEffect(() => {
    setEditText(text);
  }, [text]);

  const paragraphs = text.split(/\n+/).filter((p) => p.trim());

  function handleSaveEdit() {
    onTextChange?.(editText);
    setIsEditing(false);
  }

  function handleCancelEdit() {
    setEditText(text);
    setIsEditing(false);
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6 pr-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">原文阅读</h2>
            <p className="text-xs text-slate-400 mt-1">
              {text.length.toLocaleString()} 字
              {ocrSource && (
                <span className="ml-2 px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-medium">
                  OCR 识别
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {editable && !isEditing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="text-slate-500 hover:text-slate-700 h-7 text-xs gap-1"
              >
                <Pencil className="w-3 h-3" />
                编辑
              </Button>
            )}
            {ocrSource && onConfirm && !isEditing && (
              <Button
                size="sm"
                onClick={onConfirm}
                className="h-7 text-xs gap-1 bg-slate-900 hover:bg-slate-800 text-white"
              >
                <Check className="w-3 h-3" />
                确认无误，开始拆解
              </Button>
            )}
          </div>
        </div>

        {isEditing ? (
          <div>
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full min-h-[400px] text-[15px] leading-relaxed text-slate-700 bg-gray-50 border border-gray-200 rounded-lg p-4 focus:outline-none focus:border-blue-400 resize-none"
            />
            <div className="mt-3 flex items-center gap-2 justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelEdit}
                className="h-7 text-xs gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                取消
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEdit}
                className="h-7 text-xs gap-1 bg-slate-900 hover:bg-slate-800 text-white"
              >
                <Check className="w-3 h-3" />
                保存修改
              </Button>
            </div>
          </div>
        ) : (
          <article className="prose-none">
            {paragraphs.map((para, i) => (
              <p
                key={i}
                className="text-[15px] leading-relaxed text-slate-700 mb-4 indent-8"
              >
                {para.trim()}
              </p>
            ))}
          </article>
        )}
      </div>
    </ScrollArea>
  );
}
