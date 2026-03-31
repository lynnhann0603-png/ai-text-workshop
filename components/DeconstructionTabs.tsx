"use client";

import { DeconstructionResult } from "@/lib/schemas";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import AnalysisTable from "./AnalysisTable";
import ThreeSnowflakes from "./ThreeSnowflakes";
import EmotionCurve from "./EmotionCurve";
import { TableProperties, Snowflake, Activity } from "lucide-react";

interface DeconstructionTabsProps {
  result: DeconstructionResult | null;
  isLoading: boolean;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 p-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="border border-gray-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      ))}
    </div>
  );
}

export default function DeconstructionTabs({
  result,
  isLoading,
}: DeconstructionTabsProps) {
  return (
    <div className="h-full flex flex-col">
      <Tabs defaultValue="analysis" className="h-full flex flex-col">
        <div className="flex-shrink-0 border-b border-gray-200 px-6">
          <TabsList className="h-auto p-0 bg-transparent rounded-none gap-6">
            <TabsTrigger
              value="analysis"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-slate-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-sm text-slate-500 data-[state=active]:text-slate-800 px-0 py-3 transition-colors duration-200"
            >
              <TableProperties className="w-4 h-4 mr-1.5" />
              拆解表
            </TabsTrigger>
            <TabsTrigger
              value="snowflakes"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-slate-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-sm text-slate-500 data-[state=active]:text-slate-800 px-0 py-3 transition-colors duration-200"
            >
              <Snowflake className="w-4 h-4 mr-1.5" />
              三片雪花
            </TabsTrigger>
            <TabsTrigger
              value="emotion"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-slate-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-sm text-slate-500 data-[state=active]:text-slate-800 px-0 py-3 transition-colors duration-200"
            >
              <Activity className="w-4 h-4 mr-1.5" />
              情绪曲线
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full">
            <div className="p-6">
              {isLoading ? (
                <LoadingSkeleton />
              ) : result ? (
                <>
                  <TabsContent value="analysis" className="m-0 mt-0">
                    <AnalysisTable data={result.deconstruction_table} />
                  </TabsContent>
                  <TabsContent value="snowflakes" className="m-0 mt-0">
                    <ThreeSnowflakes data={result.three_snowflakes} />
                  </TabsContent>
                  <TabsContent value="emotion" className="m-0 mt-0">
                    <EmotionCurve data={result.emotion_curve} />
                  </TabsContent>
                </>
              ) : (
                <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
                  点击「开始拆解」后，AI 分析报告将在此展示
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </Tabs>
    </div>
  );
}
