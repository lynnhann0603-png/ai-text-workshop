"use client";

import { RegenerationResult, RegenerationOutline } from "@/lib/schemas";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Wand2, Sparkles } from "lucide-react";

interface CreativeRegenProps {
  result: RegenerationResult | null;
  isLoading: boolean;
  onGenerate: () => void;
  disabled?: boolean;
}

function OutlineCard({ outline, index }: { outline: RegenerationOutline; index: number }) {
  const colors = [
    { bg: "bg-rose-50", border: "border-rose-200", badge: "bg-rose-100 text-rose-700" },
    { bg: "bg-sky-50", border: "border-sky-200", badge: "bg-sky-100 text-sky-700" },
    { bg: "bg-amber-50", border: "border-amber-200", badge: "bg-amber-100 text-amber-700" },
  ];
  const color = colors[index % 3];

  return (
    <Card className={`border ${color.border} shadow-none`}>
      <CardHeader className="pb-2 pt-4 px-5">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-slate-800">
            大纲 {index + 1}：{outline.title}
          </CardTitle>
          <Badge variant="secondary" className={`text-xs ${color.badge}`}>
            {outline.genre}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-4 space-y-3">
        <div>
          <p className="text-xs text-slate-500 mb-1 font-medium">核心梗</p>
          <p className={`text-sm text-slate-800 ${color.bg} rounded-md px-3 py-2`}>
            {outline.snowflake_1}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1 font-medium">四段式大纲</p>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {outline.snowflake_2}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1 font-medium">核心场景</p>
          <Accordion type="single" collapsible defaultValue="s-0">
            {outline.snowflake_3.map((scene, i) => (
              <AccordionItem key={i} value={`s-${i}`} className="border-b-0">
                <AccordionTrigger className="text-sm text-slate-600 hover:text-slate-900 hover:no-underline py-1.5">
                  <span className="flex items-center gap-2 text-left">
                    <span className="text-xs text-slate-400 font-mono">{String(i + 1).padStart(2, "0")}</span>
                    {scene.replace(/^场景\d+[:：]\s*/, "")}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-sm text-slate-500 pb-1 pl-6">
                  {scene}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="border border-gray-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3 w-3/5" />
          <Skeleton className="h-20 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function CreativeRegen({
  result,
  isLoading,
  onGenerate,
  disabled,
}: CreativeRegenProps) {
  return (
    <div className="space-y-4 mt-6 pt-6 border-t border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wand2 className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-800">创意重构</h3>
          <span className="text-xs text-slate-400">换汤不换药</span>
        </div>
        <Button
          onClick={onGenerate}
          disabled={isLoading || disabled}
          size="sm"
          className="gap-1.5 bg-slate-900 hover:bg-slate-800 text-white"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isLoading ? "生成中..." : "生成同频演化大纲"}
        </Button>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : result ? (
        <div className="space-y-4">
          {result.outlines.map((outline, i) => (
            <OutlineCard key={i} outline={outline} index={i} />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center h-24 text-slate-400 text-sm border border-dashed border-gray-200 rounded-lg">
          点击上方按钮，AI 将生成 3 个同频道不同题材的替代大纲
        </div>
      )}
    </div>
  );
}
