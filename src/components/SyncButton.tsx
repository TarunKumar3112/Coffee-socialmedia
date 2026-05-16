"use client";

import { useState } from "react";
import { RefreshCw, Check, AlertCircle } from "lucide-react";

export function SyncButton() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function sync() {
    setState("loading");
    setMsg("");
    try {
      const res = await fetch("/api/collect", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      setMsg(`${data.followers?.toLocaleString()} followers · ${data.posts_synced} posts`);
      setState("done");
      setTimeout(() => { setState("idle"); window.location.reload(); }, 3000);
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : String(err));
      setState("error");
      setTimeout(() => setState("idle"), 5000);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={sync}
        disabled={state === "loading"}
        className={`
          inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium
          transition-colors duration-150 border
          ${state === "loading"
            ? "bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed"
            : state === "done"
            ? "bg-green-50 text-green-700 border-green-200"
            : state === "error"
            ? "bg-red-50 text-red-700 border-red-200"
            : "bg-zinc-950 text-white border-zinc-950 hover:bg-zinc-800"
          }
        `}
      >
        {state === "loading" && <RefreshCw size={13} className="animate-spin" />}
        {state === "done" && <Check size={13} />}
        {state === "error" && <AlertCircle size={13} />}
        {state === "loading" ? "Syncing…"
         : state === "done"  ? "Synced"
         : state === "error" ? "Failed"
         : "Sync Now"}
      </button>
      {msg && (
        <p className={`text-[11px] ${state === "error" ? "text-red-500" : "text-zinc-400"}`}>
          {msg}
        </p>
      )}
    </div>
  );
}
