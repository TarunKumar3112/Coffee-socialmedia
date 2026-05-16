"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export function Pagination({ currentPage, totalPages }: { currentPage: number; totalPages: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  if (totalPages <= 1) return null;

  const goto = (page: number) => {
    const params = new URLSearchParams(sp.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const visible = pages.filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1);

  return (
    <div className="flex items-center justify-center gap-1 mt-4 pt-4 border-t border-zinc-100">
      <button
        onClick={() => goto(currentPage - 1)}
        disabled={currentPage <= 1}
        className="h-7 px-2.5 text-[12px] text-zinc-500 border border-zinc-200 rounded-md hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        ← Prev
      </button>

      {visible.map((p, i) => {
        const prev = visible[i - 1];
        return (
          <span key={p} className="flex items-center gap-1">
            {prev && p - prev > 1 && <span className="text-zinc-300 text-[11px] px-1">…</span>}
            <button
              onClick={() => goto(p)}
              className={`w-7 h-7 text-[12px] rounded-md transition-colors ${
                p === currentPage
                  ? "bg-zinc-950 text-white font-medium"
                  : "border border-zinc-200 text-zinc-500 hover:bg-zinc-50"
              }`}
            >
              {p}
            </button>
          </span>
        );
      })}

      <button
        onClick={() => goto(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="h-7 px-2.5 text-[12px] text-zinc-500 border border-zinc-200 rounded-md hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        Next →
      </button>
    </div>
  );
}
