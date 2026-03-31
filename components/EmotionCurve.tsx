"use client";

import { EmotionPoint } from "@/lib/schemas";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

interface EmotionCurveProps {
  data: EmotionPoint[];
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: EmotionPoint }>;
  label?: string;
}) {
  if (active && payload && payload.length) {
    const point = payload[0].payload;
    return (
      <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
        <p className="text-sm font-medium text-slate-800">{point.stage}</p>
        <p className="text-xs text-slate-500">
          情绪张力：<span className="font-semibold text-slate-700">{point.tension}/10</span>
        </p>
      </div>
    );
  }
  return null;
}

export default function EmotionCurve({ data }: EmotionCurveProps) {
  const maxTension = Math.max(...data.map((d) => d.tension));
  const minTension = Math.min(...data.map((d) => d.tension));
  const avgTension = (data.reduce((s, d) => s + d.tension, 0) / data.length).toFixed(1);

  return (
    <div className="space-y-4">
      {/* 统计概览 */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "最高张力", value: maxTension, color: "text-red-600" },
          { label: "最低张力", value: minTension, color: "text-blue-600" },
          { label: "平均张力", value: avgTension, color: "text-slate-600" },
        ].map((stat) => (
          <Card key={stat.label} className="border border-gray-200 shadow-none">
            <CardContent className="p-3 text-center">
              <p className="text-xs text-slate-500">{stat.label}</p>
              <p className={`text-xl font-semibold ${stat.color}`}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 折线图 */}
      <Card className="border border-gray-200 shadow-none">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" />
            情绪张力曲线
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-4">
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="tensionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="stage"
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 10]}
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                  ticks={[0, 2, 4, 6, 8, 10]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="tension"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#tensionGradient)"
                  dot={{ fill: "#6366f1", strokeWidth: 2, stroke: "#fff", r: 4 }}
                  activeDot={{ r: 6, fill: "#6366f1", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 数据表格 */}
      <Card className="border border-gray-200 shadow-none">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  剧情阶段
                </th>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  张力
                </th>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  可视化
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((point, i) => (
                <tr key={i} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-2.5 text-slate-700">{point.stage}</td>
                  <td className="px-5 py-2.5 font-medium text-slate-800">
                    {point.tension}
                  </td>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                          style={{ width: `${point.tension * 10}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400">{point.tension}/10</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
