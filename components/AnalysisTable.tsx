"use client";

import { DeconstructionTable as DT } from "@/lib/schemas";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Zap,
  Users,
  AlertCircle,
  BarChart3,
  Quote,
  TrendingUp,
} from "lucide-react";

interface AnalysisTableProps {
  data: DT;
}

export default function AnalysisTable({ data }: AnalysisTableProps) {
  return (
    <div className="space-y-4">
      {/* 1. 基础信息 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-500" />
            基础信息
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            {data.basic_info}
          </p>
        </CardContent>
      </Card>

      {/* 2. 黄金开头 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            黄金开头（前500字）
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            {data.golden_opening}
          </p>
        </CardContent>
      </Card>

      {/* 3. 人设标签 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            人设标签
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4 space-y-3">
          <div>
            <Badge variant="secondary" className="mb-1.5 text-xs bg-blue-50 text-blue-700 border-blue-200">
              女主
            </Badge>
            <p className="text-sm text-slate-700">{data.characters.protagonist}</p>
          </div>
          <div>
            <Badge variant="secondary" className="mb-1.5 text-xs bg-red-50 text-red-700 border-red-200">
              反派
            </Badge>
            <p className="text-sm text-slate-700">{data.characters.villain}</p>
          </div>
        </CardContent>
      </Card>

      {/* 4. 卡点/付费点 - 高亮 */}
      <Alert className="bg-amber-50 border-amber-200">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <div className="ml-1">
          <p className="text-sm font-semibold text-amber-800 mb-1">
            🚨 卡点 / 付费点
          </p>
          <AlertDescription className="text-sm text-amber-900 leading-relaxed">
            {data.paywall_cliffhanger}
          </AlertDescription>
        </div>
      </Alert>

      {/* 5. 剧情节奏图 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-slate-500" />
            剧情节奏图
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <div className="space-y-3">
            {[
              { label: "起 (0-10%)", value: data.pacing.qi_0_10, color: "bg-emerald-100 text-emerald-700" },
              { label: "承 (10-40%)", value: data.pacing.cheng_10_40, color: "bg-blue-100 text-blue-700" },
              { label: "转 (40-80%)", value: data.pacing.zhuan_40_80, color: "bg-purple-100 text-purple-700" },
              { label: "合 (80-100%)", value: data.pacing.he_80_100, color: "bg-slate-100 text-slate-700" },
            ].map((item) => (
              <div key={item.label} className="flex gap-3">
                <Badge
                  variant="secondary"
                  className={`flex-shrink-0 text-xs font-medium min-w-[80px] justify-center ${item.color}`}
                >
                  {item.label}
                </Badge>
                <p className="text-sm text-slate-700 leading-relaxed">{item.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 6. 金句 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Quote className="w-4 h-4 text-slate-500" />
            金句 / 情绪点
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4 space-y-2">
          {data.golden_quotes.map((quote, i) => (
            <div
              key={i}
              className="text-sm text-slate-700 bg-slate-50 rounded-md px-3 py-2 border-l-2 border-slate-300 italic"
            >
              &ldquo;{quote}&rdquo;
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 7. 爆款归因 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-slate-500" />
            爆款归因分析
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            {data.analysis}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
