export type HashtagStat = {
  tag: string;
  count: number;
  avgLikes: number;
  avgComments: number;
};

export function HashtagTable({ data }: { data: HashtagStat[] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center py-10 text-zinc-400 text-[13px]">
        No hashtags found in captions
      </div>
    );
  }

  const maxLikes = Math.max(...data.map((d) => d.avgLikes), 1);

  return (
    <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
      {data.map((row, i) => (
        <div key={row.tag} className="flex items-center gap-3">
          <span className="text-[11px] text-zinc-400 w-4 text-right tabular shrink-0">{i + 1}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[12px] font-medium text-zinc-900 truncate">{row.tag}</span>
              <div className="flex items-center gap-3 text-[11px] text-zinc-400 shrink-0 ml-2 tabular">
                <span>{row.avgLikes.toLocaleString()} likes</span>
                <span>{row.avgComments.toLocaleString()} cmt</span>
                <span className="text-zinc-300">{row.count}p</span>
              </div>
            </div>
            <div className="h-1 bg-zinc-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-zinc-900 transition-all duration-500"
                style={{ width: `${(row.avgLikes / maxLikes) * 100}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
