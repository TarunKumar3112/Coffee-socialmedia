"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, TooltipProps,
} from "recharts";

export type MediaTypeStat = {
  type: string;
  count: number;
  avgLikes: number;
  avgComments: number;
  avgEngagement: number;
};

const LABELS: Record<string, string> = {
  IMAGE: "Image",
  VIDEO: "Reel / Video",
  CAROUSEL_ALBUM: "Carousel",
};

function Tip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-zinc-950 text-zinc-50 text-[11px] rounded-lg px-3 py-2 shadow-xl space-y-0.5">
      <p className="text-zinc-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: p.color }} />
          {p.name}: {p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

export function MediaTypeChart({ data }: { data: MediaTypeStat[] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-56 text-zinc-400 text-[13px]">
        No data yet — run your first sync
      </div>
    );
  }

  const chartData = data.map((d) => ({
    name: LABELS[d.type] ?? d.type,
    "Avg Likes": d.avgLikes,
    "Avg Comments": d.avgComments,
    Posts: d.count,
  }));

  return (
    <div className="space-y-4">
      {/* Summary row */}
      <div className="flex gap-3 flex-wrap">
        {data.map((d) => (
          <div key={d.type} className="flex-1 min-w-[90px] bg-white border border-zinc-200 rounded-lg px-3 py-2.5">
            <p className="text-[10px] text-zinc-400 uppercase tracking-wide font-medium mb-1">
              {LABELS[d.type] ?? d.type}
            </p>
            <p className="text-[20px] font-bold text-zinc-950 tabular leading-none">{d.count}</p>
            <p className="text-[11px] text-zinc-400 mt-1">
              {d.avgLikes.toLocaleString()} avg likes
            </p>
          </div>
        ))}
      </div>
      {/* Chart */}
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="2 4" stroke="#f4f4f5" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#a1a1aa" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} axisLine={false} tickLine={false} width={36} />
          <Tooltip content={<Tip />} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
          <Bar dataKey="Avg Likes"    fill="#09090b" radius={[3, 3, 0, 0]} maxBarSize={32} />
          <Bar dataKey="Avg Comments" fill="#d4d4d8" radius={[3, 3, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
