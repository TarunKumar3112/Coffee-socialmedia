"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer, TooltipProps,
} from "recharts";

export type EngRatePoint = { date: string; rate: number };

function Tip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-zinc-950 text-zinc-50 text-[11px] rounded-lg px-3 py-2 shadow-xl">
      <p className="text-zinc-400 mb-0.5">{label}</p>
      <p className="font-semibold">{payload[0].value?.toFixed(2)}% engagement</p>
    </div>
  );
}

export function EngagementRateChart({ data, avg }: { data: EngRatePoint[]; avg: number }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-56 text-zinc-400 text-[13px]">
        No data yet — run your first sync
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09090b" stopOpacity={0.06} />
            <stop offset="100%" stopColor="#09090b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 4" stroke="#f4f4f5" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 9, fill: "#a1a1aa" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#a1a1aa" }}
          axisLine={false}
          tickLine={false}
          width={48}
          tickFormatter={(v) => `${v.toFixed(1)}%`}
        />
        <Tooltip content={<Tip />} cursor={{ stroke: "#e4e4e7", strokeWidth: 1 }} />
        {avg > 0 && (
          <ReferenceLine
            y={avg}
            stroke="#d4d4d8"
            strokeDasharray="4 3"
            strokeWidth={1}
            label={{ value: `avg ${avg.toFixed(1)}%`, position: "insideTopRight", fontSize: 9, fill: "#a1a1aa" }}
          />
        )}
        <Area
          type="monotone"
          dataKey="rate"
          stroke="#09090b"
          strokeWidth={2}
          fill="url(#engGrad)"
          dot={false}
          activeDot={{ r: 4, fill: "#09090b", strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
