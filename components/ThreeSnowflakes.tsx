"use client";

import { ThreeSnowflakes as TSF } from "@/lib/schemas";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Snowflake, Layers, List } from "lucide-react";

interface ThreeSnowflakesProps {
  data: TSF;
}

export default function ThreeSnowflakes({ data }: ThreeSnowflakesProps) {
  return (
    <div className="space-y-4">
      {/* 第一片雪花 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Snowflake className="w-4 h-4 text-sky-500" />
            第一片雪花
            <Badge variant="secondary" className="text-xs font-normal bg-sky-50 text-sky-600">
              一句话核心梗
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <p className="text-sm text-slate-800 font-medium leading-relaxed bg-sky-50 rounded-lg px-4 py-3 border border-sky-100">
            {data.snowflake_1}
          </p>
        </CardContent>
      </Card>

      {/* 第二片雪花 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-500" />
            第二片雪花
            <Badge variant="secondary" className="text-xs font-normal bg-violet-50 text-violet-600">
              四段式大纲
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <div className="text-sm text-slate-700 leading-relaxed space-y-3">
            {(() => {
              const text = data.snowflake_2;
              // 尝试按"起：""承：""转：""合："分段
              const segments = text.split(/(?=(?:起|承|转|合)[:：])/);
              if (segments.filter(s => s.trim()).length >= 4) {
                return segments.filter(s => s.trim()).map((seg, i) => {
                  const match = seg.match(/^(起|承|转|合)[:：]\s*/);
                  const label = match ? match[1] : "";
                  const content = match ? seg.slice(match[0].length) : seg;
                  const colors: Record<string, string> = {
                    "起": "bg-amber-50 text-amber-700 border-amber-200",
                    "承": "bg-blue-50 text-blue-700 border-blue-200",
                    "转": "bg-purple-50 text-purple-700 border-purple-200",
                    "合": "bg-emerald-50 text-emerald-700 border-emerald-200",
                  };
                  return (
                    <div key={i} className="flex gap-2">
                      {label && (
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-semibold border flex-shrink-0 mt-0.5 ${colors[label] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
                          {label}
                        </span>
                      )}
                      <p className="flex-1 whitespace-pre-wrap">{content.trim()}</p>
                    </div>
                  );
                });
              }
              // fallback: 按换行分段
              return text.split(/\n+/).filter((p: string) => p.trim()).map((p: string, i: number) => (
                <p key={i} className="whitespace-pre-wrap">{p.trim()}</p>
              ));
            })()}
          </div>
        </CardContent>
      </Card>

      {/* 第三片雪花 - 手风琴 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <List className="w-4 h-4 text-emerald-500" />
            第三片雪花
            <Badge variant="secondary" className="text-xs font-normal bg-emerald-50 text-emerald-600">
              {data.snowflake_3.length} 个核心场景
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <Accordion
            type="multiple"
            defaultValue={["scene-0", "scene-1"]}
            className="space-y-1"
          >
            {data.snowflake_3.map((scene, i) => (
              <AccordionItem
                key={i}
                value={`scene-${i}`}
                className="border border-gray-100 rounded-md px-3"
              >
                <AccordionTrigger className="text-sm text-slate-700 hover:text-slate-900 hover:no-underline py-2.5">
                  <span className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-mono w-6">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-left">
                      {scene.replace(/^场景\d+[:：]\s*/, "")}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-sm text-slate-600 pb-3 pl-8">
                  {scene}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
