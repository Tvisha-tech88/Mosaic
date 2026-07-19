"use client";

import { PanelLeft, PanelRight, Share2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Node } from "@xyflow/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MosaicBoard } from "./mosaic-board";
import { PlannerRail } from "./planner-rail";
import { ThinkingNotebook } from "./thinking-notebook";
import type { MosaicTileData } from "./types";
import { mosaicStorage, type StoredMosaic } from "@/services/mosaic-storage";
import { useMosaicPersistence } from "@/hooks/use-mosaic-persistence";

export function MosaicStudio({ boardId, question }: { boardId: string; question?: string }) {
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [plannerVisible, setPlannerVisible] = useState(true);
  const [notebookVisible, setNotebookVisible] = useState(true);
  const [selectedTile, setSelectedTile] = useState<Node<MosaicTileData>>();
  const [board, setBoard] = useState<StoredMosaic>();
  const [shareMessage, setShareMessage] = useState("");
  const creatingBoard = useRef(false);
  const router = useRouter();
  const { persist, saveError, retry } = useMosaicPersistence(board);

  useEffect(() => {
    const existing = boardId === "new" ? undefined : mosaicStorage.get(boardId);
    if (existing) { setBoard(existing); return; }
    if (boardId === "new" && !creatingBoard.current) {
      creatingBoard.current = true;
      const created = mosaicStorage.create(question || "");
      router.replace(`/canvas/${created.id}`);
    }
  }, [boardId, question, router]);

  const rename = useCallback((title: string) => setBoard((current) => {
    if (!current) return current;
    const next = { ...current, title };
    persist(next);
    return next;
  }), [persist]);
  const saveBoard = useCallback((changes: Pick<StoredMosaic, "nodes" | "edges" | "selectedId" | "mosaicSummary">) => setBoard((current) => {
    if (!current) return current;
    const next = { ...current, ...changes };
    persist(next);
    return next;
  }), [persist]);
  const share = useCallback(async () => {
    try { await navigator.clipboard.writeText(window.location.href); setShareMessage("Link copied"); }
    catch { setShareMessage("Copy this page's address to share it"); }
    window.setTimeout(() => setShareMessage(""), 2400);
  }, []);

  if (!board) return <div className="flex h-dvh bg-[#fbf7ef]" />;
  return <div className="flex h-dvh overflow-hidden bg-[#fbf7ef] text-[#342e2b]">
    {plannerVisible ? <PlannerRail open onClose={() => setPlannerVisible(false)} /> : null}
    {plannerOpen ? <PlannerRail compact open onClose={() => setPlannerOpen(false)} /> : null}
    <main className="flex min-w-0 flex-1 flex-col">
      <header className="flex h-[70px] shrink-0 items-center justify-between border-b border-[#e7dfd5] bg-[#fffaf3]/95 px-4 backdrop-blur-sm sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <button onClick={() => setPlannerOpen(true)} className="rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] xl:hidden" aria-label="Open planner"><PanelLeft size={19}/></button>
          <button onClick={() => setPlannerVisible((visible) => !visible)} className="hidden rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] xl:block" aria-label="Toggle planner"><PanelLeft size={19}/></button>
          <div className="min-w-0"><button onClick={() => { const title = window.prompt("Rename Mosaic", board.title); if (title?.trim()) rename(title.trim()); }} className="block max-w-full truncate text-left text-[15px] font-black text-[#423a35]">{board.title}</button><p className="mt-0.5 text-xs font-medium text-[#9c8d80]">A space to explore · saved locally</p></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" onClick={share} className="hidden sm:flex"><Share2 size={15}/> Share</Button>
          <button onClick={() => setNotebookOpen(true)} className="rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] 2xl:hidden" aria-label="Open thinking notebook"><PanelRight size={19}/></button>
          <button onClick={() => setNotebookVisible((visible) => !visible)} className="hidden rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] 2xl:block" aria-label="Toggle thinking notebook"><PanelRight size={19}/></button>
        </div>
      </header>
      <section className="min-h-0 flex-1"><MosaicBoard question={board.originalQuestion} initialBoard={board} onBoardChange={saveBoard} onSelectionChange={setSelectedTile}/></section>
    </main>
    {notebookVisible ? <ThinkingNotebook open onClose={() => setNotebookVisible(false)} selectedTile={selectedTile} onForceSave={retry} /> : null}
    {notebookOpen ? <ThinkingNotebook compact open onClose={() => setNotebookOpen(false)} selectedTile={selectedTile} onForceSave={retry} /> : null}
    {shareMessage ? <div className="absolute right-5 top-20 z-50 rounded-[4px_7px_5px_6px] bg-[#f7d96e] px-3 py-2 text-xs font-bold text-[#7a6436] shadow-md">{shareMessage}</div> : null}
    {saveError ? <div className="absolute bottom-5 left-5 z-50 rotate-[-1deg] rounded-[4px_7px_5px_6px] bg-[#f7d96e] px-3 py-2 shadow-md"><p className="font-hand text-sm text-[#7a6436]">Couldn&apos;t save your latest changes.</p><button onClick={retry} className="mt-1 text-xs font-bold text-[#9b604d]">Retry</button></div> : null}
  </div>;
}
