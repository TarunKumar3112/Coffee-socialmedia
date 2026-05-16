"use client";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

interface Props {
  from?: string;
  to?: string;
  type?: string;
  q?: string;
}

const INPUT =
  "h-8 text-[13px] border border-zinc-200 rounded-lg px-3 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 transition-colors w-full";

export function FilterBar({ from: f0 = "", to: t0 = "", type: ty0 = "", q: q0 = "" }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [from, setFrom] = useState(f0);
  const [to, setTo] = useState(t0);
  const [type, setType] = useState(ty0);
  const [q, setQ] = useState(q0);

  const apply = () => {
    const p = new URLSearchParams();
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (type) p.set("type", type);
    if (q) p.set("q", q);
    router.push(`${pathname}${p.size ? "?" + p.toString() : ""}`);
  };

  const reset = () => {
    setFrom(""); setTo(""); setType(""); setQ("");
    router.push(pathname);
  };

  const hasFilters = from || to || type || q;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-medium uppercase tracking-wide shrink-0">
        <SlidersHorizontal size={12} />
        Filter
      </div>

      <input
        type="date"
        value={from}
        onChange={(e) => setFrom(e.target.value)}
        className={`${INPUT} w-[130px]`}
      />
      <span className="text-[11px] text-zinc-400">to</span>
      <input
        type="date"
        value={to}
        onChange={(e) => setTo(e.target.value)}
        className={`${INPUT} w-[130px]`}
      />

      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className={`${INPUT} w-[130px]`}
      >
        <option value="">All types</option>
        <option value="IMAGE">Image</option>
        <option value="VIDEO">Reel / Video</option>
        <option value="CAROUSEL_ALBUM">Carousel</option>
      </select>

      <div className="relative flex-1 min-w-[160px]">
        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && apply()}
          placeholder="Search captions…"
          className={`${INPUT} pl-7`}
        />
      </div>

      <button
        onClick={apply}
        className="h-8 px-3 bg-zinc-950 text-white text-[13px] font-medium rounded-lg hover:bg-zinc-800 transition-colors shrink-0"
      >
        Apply
      </button>
      {hasFilters && (
        <button
          onClick={reset}
          className="h-8 px-2.5 flex items-center gap-1 border border-zinc-200 text-zinc-500 text-[13px] rounded-lg hover:bg-zinc-50 transition-colors shrink-0"
        >
          <X size={12} /> Reset
        </button>
      )}
    </div>
  );
}
