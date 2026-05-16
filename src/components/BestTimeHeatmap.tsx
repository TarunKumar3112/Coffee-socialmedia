"use client";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 24 }, (_, i) =>
  i === 0 ? "12a" : i < 12 ? `${i}a` : i === 12 ? "12p" : `${i - 12}p`
);

function cellBg(value: number, max: number): string {
  if (max === 0 || value === 0) return "#f4f4f5";
  const t = value / max;
  if (t < 0.15) return "#e4e4e7";
  if (t < 0.35) return "#a1a1aa";
  if (t < 0.55) return "#71717a";
  if (t < 0.75) return "#3f3f46";
  return "#09090b";
}

export function BestTimeHeatmap({
  data,
  countData,
}: {
  data: number[][];
  countData: number[][];
}) {
  const max = Math.max(...data.flat(), 1);
  const hasData = data.flat().some((v) => v > 0);

  if (!hasData) {
    return (
      <div className="flex items-center justify-center py-10 text-zinc-400 text-[13px]">
        No posting history — run your first sync
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex items-center justify-end gap-2 text-[10px] text-zinc-400">
        <span>Less</span>
        {["#f4f4f5", "#e4e4e7", "#a1a1aa", "#3f3f46", "#09090b"].map((c, i) => (
          <div key={i} className="w-3.5 h-3.5 rounded-sm" style={{ background: c }} />
        ))}
        <span>More</span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          {/* Hour labels */}
          <div className="flex mb-1.5 ml-10">
            {HOURS.map((h, i) => (
              <div key={i} className="flex-1 text-center text-[8px] text-zinc-400">
                {i % 4 === 0 ? h : ""}
              </div>
            ))}
          </div>
          {/* Rows */}
          {DAYS.map((day, d) => (
            <div key={day} className="flex items-center mb-1 gap-1">
              <span className="w-9 text-[10px] text-zinc-400 text-right pr-2 shrink-0">{day}</span>
              {Array.from({ length: 24 }, (_, h) => {
                const val = data[d][h];
                const cnt = countData[d][h];
                return (
                  <div
                    key={h}
                    title={
                      cnt > 0
                        ? `${day} ${HOURS[h]} — avg ${Math.round(val).toLocaleString()} eng (${cnt} post${cnt !== 1 ? "s" : ""})`
                        : `${day} ${HOURS[h]} — no posts`
                    }
                    className="flex-1 h-5 rounded-sm cursor-default"
                    style={{ background: cellBg(val, max) }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="text-[10px] text-zinc-400 text-right">
        Hover a cell to see details · based on post timestamps
      </p>
    </div>
  );
}
