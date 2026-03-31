"use client";

import { Card } from "@/components/ui/card";
import { FileText, ExternalLink } from "lucide-react";

interface DocSuccessCardProps {
  url: string;
  title?: string;
}

export default function DocSuccessCard({ url, title = "AI 拆解报告" }: DocSuccessCardProps) {
  return (
    <Card className="border border-sky-200 shadow-none bg-sky-50/50 mt-4">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 p-4 hover:bg-sky-50 transition-colors duration-200 rounded-lg"
      >
        <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center flex-shrink-0">
          <FileText className="w-5 h-5 text-sky-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-700 truncate">{title}</p>
          <p className="text-xs text-slate-400">已保存到腾讯文档 · 点击查看</p>
        </div>
        <ExternalLink className="w-4 h-4 text-sky-400 flex-shrink-0" />
      </a>
    </Card>
  );
}
