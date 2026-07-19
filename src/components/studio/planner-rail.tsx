"use client";

import { Archive, Bookmark, Clock3, FolderHeart, LayoutTemplate, PanelLeftClose, Sparkles, WandSparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { mosaicStorage, type MosaicSummary } from "@/services/mosaic-storage";

const templates = [["Career", "What should my next career move be?"], ["Study Abroad", "Should I study abroad?"], ["Startup Idea", "Should I pursue this startup idea?"], ["Big Purchase", "Should I make this big purchase?"], ["Life Decision", "How should I approach this life decision?"]] as const;
const comingSoon = [["Favorites", FolderHeart], ["Collections", Sparkles], ["Pinned Tiles", Bookmark], ["Archive", Archive]] as const;

export function PlannerRail({ open, onClose, compact }: { open: boolean; onClose: () => void; compact?: boolean }) {
  const [recent, setRecent] = useState<MosaicSummary[]>([]);
  useEffect(() => { setRecent(mosaicStorage.list().slice(0, 5)); }, []);
  return (
    <aside className={cn("planner-paper z-30 flex h-full w-[272px] shrink-0 flex-col border-r border-[#e7dfd5] bg-[#faf8f4]", compact ? "fixed inset-y-0 left-0 shadow-[14px_0_40px_rgba(68,48,33,.16)]" : "hidden xl:flex", open ? "translate-x-0" : "-translate-x-full xl:translate-x-0")}>
      <div className="flex items-center justify-between px-5 pb-6 pt-5">
        <div><p className="font-hand text-xs font-bold uppercase tracking-[.15em] text-[#af7d5b]">Your planner</p><h2 className="mt-1 font-display text-2xl">Places to think</h2></div>
        <button onClick={onClose} className="rounded-full p-2 text-[#887b70] hover:bg-[#f1e9df]" aria-label="Close planner"><X className="xl:hidden" size={18} /><PanelLeftClose className="hidden xl:block" size={18} /></button>
      </div>
      <nav className="space-y-1 px-3" aria-label="Thinking planner">
        <details open><summary className="group flex cursor-pointer list-none items-center gap-3 rounded-[13px_10px_14px_11px] px-3 py-3 text-left hover:bg-[#f2eae0]"><span className="grid size-8 place-items-center rounded-[10px_8px_10px_8px] bg-[#fffaf3] text-[#a17356] shadow-sm"><Clock3 size={16}/></span><span className="text-sm font-bold text-[#5d5047]">Recent Pages</span></summary><div className="space-y-1 px-3 pb-2">{recent.length ? recent.map((board) => <Link onClick={onClose} key={board.id} href={`/canvas/${board.id}`} className="block truncate rounded px-2 py-1.5 text-xs font-bold text-[#796c62] hover:bg-[#f2eae0]">{board.title}</Link>) : <Link onClick={onClose} href="/" className="block rounded px-2 py-1.5 text-xs font-bold text-[#796c62] hover:bg-[#f2eae0]">Start your first Mosaic</Link>}</div></details>
        <details><summary className="group flex cursor-pointer list-none items-center gap-3 rounded-[13px_10px_14px_11px] px-3 py-3 text-left hover:bg-[#f2eae0]"><span className="grid size-8 place-items-center rounded-[10px_8px_10px_8px] bg-[#fffaf3] text-[#a17356] shadow-sm"><LayoutTemplate size={16}/></span><span className="text-sm font-bold text-[#5d5047]">Starter Templates</span></summary><div className="space-y-1 px-3 pb-2">{templates.map(([label, prompt]) => <Link onClick={onClose} key={label} href={`/?prompt=${encodeURIComponent(prompt)}`} className="block rounded px-2 py-1.5 text-xs font-bold text-[#796c62] hover:bg-[#f2eae0]">{label}</Link>)}</div></details>
        {comingSoon.map(([label, Icon]) => <div key={label} aria-disabled="true" className="flex cursor-default items-center gap-3 rounded-[13px_10px_14px_11px] px-3 py-3 text-[#a99c91]"><span className="grid size-8 place-items-center rounded-[10px_8px_10px_8px] bg-[#fffaf3] text-[#b5a99e] shadow-sm"><Icon size={16}/></span><span className="text-sm font-bold">{label}</span><span className="ml-auto text-[10px] font-bold">Coming soon</span></div>)}
      </nav>
      <div className="mx-4 mt-7 rounded-[17px_12px_18px_13px] border border-dashed border-[#d9c8b5] bg-[#fffaf3]/70 p-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[.12em] text-[#8d7667]"><WandSparkles size={14} className="text-[#d36e5b]" /> Future collections</div>
        <p className="mt-2 text-xs leading-5 text-[#85766b]">When your Mosaic grows, new paths can find themselves here.</p>
      </div>
      <p className="mt-auto px-6 pb-5 text-[10px] font-bold uppercase tracking-[.14em] text-[#aa9b8d]">Room for every unfinished thought</p>
    </aside>
  );
}
