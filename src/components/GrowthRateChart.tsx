"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell, ReferenceLine, ResponsiveContainer, TooltipProps,
} from "recharts";

export type GrowthPoint = { date: string; growth: number };

function Tip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value ?? 0;
  return (
    <div className="bg-zinc-950 text-zinc-50 text-[11px] rounded-lg px-3 py-2 shadow-xl">
      <p className="text-zinc-400 mb-0.5">{label}</p>
      <p className={`font-semibold ${v >= 0 ? "text-green-400" : "text-red-400"}`}>
        {v >= 0 ? "+" : ""}{v.toFixed(3)}%
      </p>
    </div>
  );
}

export function GrowthRateChart({ data }: { data: GrowthPoint[] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-56 text-zinc-400 text-[13px]">
        Not enough data — need at least 2 syncs
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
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
          width={52}
          tickFormatter={(v) => `${v.toFixed(2)}%`}
        />
        <Tooltip content={<Tip />} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
        <ReferenceLine y={0} stroke="#e4e4e7" strokeWidth={1} />
        <Bar dataKey="growth" radius={[3, 3, 0, 0]} maxBarSize={20}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.growth >= 0 ? "#16a34a" : "#dc2626"} fillOpacity={0.8} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
