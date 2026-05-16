import { ExternalLink } from "lucide-react";

type Post = {
  id: string;
  permalink: string;
  media_type: string;
  caption: string | null;
  posted_at: string | null;
  like_count: number;
  comments_count: number;
};

const TYPE_LABEL: Record<string, string> = {
  IMAGE: "Image",
  VIDEO: "Reel",
  CAROUSEL_ALBUM: "Carousel",
};

function engRate(post: Post, followers: number): string {
  if (!followers) return "—";
  const rate = ((post.like_count + post.comments_count) / followers) * 100;
  return rate.toFixed(2) + "%";
}

function clRatio(post: Post): string {
  if (!post.like_count) return "—";
  return (post.comments_count / post.like_count).toFixed(3);
}

export function PostsTable({ posts, followers = 0 }: { posts: Post[]; followers?: number }) {
  if (!posts.length) {
    return (
      <div className="flex items-center justify-center py-10 text-zinc-400 text-[13px]">
        No posts match your filters
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            {["Post", "Type", "Likes", "Comments", "Eng%", "C/L", "Date"].map((h, i) => (
              <th
                key={h}
                className={`pb-2.5 text-[10px] font-medium text-zinc-400 uppercase tracking-wider border-b border-zinc-100 ${
                  i > 1 ? "text-right" : "text-left"
                } ${i === 0 ? "pr-4 min-w-[160px]" : "px-3"}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {posts.map((p) => (
            <tr key={p.id} className="group border-b border-zinc-50 hover:bg-zinc-50 transition-colors duration-100">
              {/* Caption */}
              <td className="py-3 pr-4">
                <a
                  href={p.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[13px] text-zinc-700 hover:text-zinc-950 transition-colors"
                  title={p.caption ?? ""}
                >
                  <span className="truncate max-w-[200px] block">
                    {p.caption
                      ? p.caption.replace(/\n/g, " ").slice(0, 50) + (p.caption.length > 50 ? "…" : "")
                      : <span className="text-zinc-400 italic">No caption</span>}
                  </span>
                  <ExternalLink size={10} className="shrink-0 opacity-0 group-hover:opacity-40 transition-opacity" />
                </a>
              </td>
              {/* Type */}
              <td className="py-3 px-3">
                <span className="text-[11px] text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-md whitespace-nowrap">
                  {TYPE_LABEL[p.media_type] ?? p.media_type}
                </span>
              </td>
              {/* Likes */}
              <td className="py-3 px-3 text-right text-[13px] font-medium text-zinc-900 tabular">
                {(p.like_count ?? 0).toLocaleString()}
              </td>
              {/* Comments */}
              <td className="py-3 px-3 text-right text-[13px] text-zinc-500 tabular">
                {(p.comments_count ?? 0).toLocaleString()}
              </td>
              {/* Engagement rate */}
              <td className="py-3 px-3 text-right">
                <span className="text-[11px] text-zinc-600 bg-zinc-100 px-1.5 py-0.5 rounded tabular">
                  {engRate(p, followers)}
                </span>
              </td>
              {/* C/L ratio */}
              <td className="py-3 px-3 text-right text-[11px] text-zinc-400 tabular">
                {clRatio(p)}
              </td>
              {/* Date */}
              <td className="py-3 pl-3 text-[11px] text-zinc-400 whitespace-nowrap">
                {p.posted_at
                  ? new Date(p.posted_at).toLocaleDateString("en-GB", {
                      day: "numeric", month: "short", year: "numeric",
                    })
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
