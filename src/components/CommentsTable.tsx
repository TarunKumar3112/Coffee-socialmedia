type Comment = {
  id: string;
  text: string | null;
  username: string | null;
  commented_at: string | null;
  like_count: number;
  post_id: string;
};

function timeAgo(iso: string | null): string {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  const d = Math.floor(diff / 86_400_000);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  return "Just now";
}

function avatarLetter(username: string | null): string {
  return (username ?? "?")[0].toUpperCase();
}

export function CommentsTable({ comments }: { comments: Comment[] }) {
  if (!comments.length) {
    return (
      <div className="flex items-center justify-center py-10 text-zinc-400 text-[13px]">
        No comments yet — run your first sync
      </div>
    );
  }

  return (
    <div className="space-y-0 max-h-[400px] overflow-y-auto divide-y divide-zinc-50">
      {comments.map((c) => (
        <div key={c.id} className="flex gap-3 py-3 hover:bg-zinc-50 transition-colors duration-100 px-1">
          <div className="w-7 h-7 rounded-full bg-zinc-100 text-zinc-600 flex items-center justify-center text-[11px] font-semibold flex-shrink-0">
            {avatarLetter(c.username)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2 mb-0.5">
              <span className="text-[12px] font-semibold text-zinc-900">
                @{c.username ?? "unknown"}
              </span>
              <span className="text-[10px] text-zinc-400 whitespace-nowrap tabular">
                {timeAgo(c.commented_at)}
              </span>
            </div>
            <p className="text-[12px] text-zinc-500 leading-relaxed line-clamp-2">
              {c.text ?? "—"}
            </p>
            {(c.like_count ?? 0) > 0 && (
              <p className="text-[10px] text-zinc-400 mt-0.5 tabular">
                {c.like_count} likes
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
