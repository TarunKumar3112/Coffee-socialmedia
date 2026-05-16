"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, TooltipProps,
} from "recharts";

type Point = { date: string; followers: number };

function Tip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-zinc-950 text-zinc-50 text-[11px] rounded-lg px-3 py-2 shadow-xl">
      <p className="text-zinc-400 mb-0.5">{label}</p>
      <p className="font-semibold">{payload[0].value?.toLocaleString()} followers</p>
    </div>
  );
}

export function FollowerChart({ data }: { data: Point[] }) {
  if (!data.length) {
    return (
      <div className="flex flex-col items-center justify-center h-56 gap-2 text-zinc-400">
        <p className="text-[13px]">No data yet — run your first sync</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="followerGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09090b" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#09090b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 4" stroke="#f4f4f5" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: "#a1a1aa" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#a1a1aa" }}
          axisLine={false}
          tickLine={false}
          width={48}
          tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}K` : v}
        />
        <Tooltip content={<Tip />} cursor={{ stroke: "#e4e4e7", strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="followers"
          stroke="#09090b"
          strokeWidth={2}
          fill="url(#followerGrad)"
          dot={false}
          activeDot={{ r: 4, fill: "#09090b", strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
