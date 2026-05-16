"use client";

import {
  ComposedChart, Bar, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, TooltipProps,
} from "recharts";

export type LikesPoint = { date: string; likes: number; comments: number };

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

export function LikesTimelineChart({ data }: { data: LikesPoint[] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-56 text-zinc-400 text-[13px]">
        No data yet — run your first sync
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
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
          width={40}
          tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}K` : String(v)}
        />
        <Tooltip content={<Tip />} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
        <Bar dataKey="likes" name="Likes" fill="#09090b" fillOpacity={0.8} radius={[3, 3, 0, 0]} maxBarSize={18} />
        <Line
          type="monotone"
          dataKey="comments"
          name="Comments"
          stroke="#a1a1aa"
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 3, fill: "#a1a1aa", strokeWidth: 0 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
