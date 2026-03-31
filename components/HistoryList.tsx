"use client";

import { HistoryItem } from "@/lib/schemas";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Trash2, FileText } from "lucide-react";

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export default function HistoryList({
  history,
  onSelect,
  onDelete,
  onClear,
}: HistoryListProps) {
  if (history.length === 0) return null;

  return (
    <div className="w-full max-w-3xl mx-auto mt-12">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Clock className="w-4 h-4" />
          拆解历史
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-xs text-slate-400 hover:text-red-500"
        >
          清空历史
        </Button>
      </div>

      <div className="space-y-2">
        {history.map((item) => (
          <Card
            key={item.id}
            className="border border-gray-200 shadow-none hover:bg-slate-50 transition-colors duration-200 cursor-pointer"
          >
            <div
              className="flex items-center justify-between p-4"
              onClick={() => onSelect(item)}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-700 truncate">
                    {item.title || "未命名拆解"}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(item.createdAt).toLocaleString("zh-CN")} ·{" "}
                    {item.originalText.length.toLocaleString()} 字
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item.id);
                }}
                className="text-slate-400 hover:text-red-500 flex-shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
