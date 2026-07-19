"use client";

import { PanelLeft, PanelRight, Share2, Sparkles } from "lucide-react";
import { useState } from "react";
import type { Node } from "@xyflow/react";
import { Button } from "@/components/ui/button";
import { MosaicBoard } from "./mosaic-board";
import { PlannerRail } from "./planner-rail";
import { ThinkingNotebook } from "./thinking-notebook";
import type { MosaicTileData } from "./types";

export function MosaicStudio({ title = "Untitled Mosaic", question }: { title?: string; question?: string }) {
  const [plannerOpen, setPlannerOpen] = useState(false); const [notebookOpen, setNotebookOpen] = useState(false);
  const [plannerVisible, setPlannerVisible] = useState(true); const [notebookVisible, setNotebookVisible] = useState(true);
  const [selectedTile, setSelectedTile] = useState<Node<MosaicTileData>>();
  return <div className="flex h-dvh overflow-hidden bg-[#fbf7ef] text-[#342e2b]">
    {plannerVisible ? <PlannerRail open onClose={() => setPlannerVisible(false)} /> : null}
    {plannerOpen ? <PlannerRail compact open onClose={() => setPlannerOpen(false)} /> : null}
    <main className="flex min-w-0 flex-1 flex-col"><header className="flex h-[70px] shrink-0 items-center justify-between border-b border-[#e7dfd5] bg-[#fffaf3]/95 px-4 backdrop-blur-sm sm:px-6"><div className="flex min-w-0 items-center gap-2 sm:gap-4"><button onClick={() => setPlannerOpen(true)} className="rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] xl:hidden" aria-label="Open planner"><PanelLeft size={19}/></button><button onClick={() => setPlannerVisible((visible) => !visible)} className="hidden rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] xl:block" aria-label="Toggle planner"><PanelLeft size={19}/></button><div className="min-w-0"><p className="truncate text-[15px] font-black text-[#423a35]">{question || title}</p><p className="mt-0.5 text-xs font-medium text-[#9c8d80]">A space to explore · saved locally</p></div></div><div className="flex items-center gap-1.5"><Button variant="outline" className="hidden sm:flex"><Share2 size={15}/> Share</Button><button onClick={() => setNotebookOpen(true)} className="rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] 2xl:hidden" aria-label="Open thinking notebook"><PanelRight size={19}/></button><button onClick={() => setNotebookVisible((visible) => !visible)} className="hidden rounded-full p-2 text-[#887b70] hover:bg-[#f3ebe1] 2xl:block" aria-label="Toggle thinking notebook"><PanelRight size={19}/></button><Button className="px-3"><Sparkles size={15}/> <span className="hidden sm:inline">Studio</span></Button></div></header><section className="min-h-0 flex-1"><MosaicBoard question={question} onSelectionChange={setSelectedTile}/></section></main>
    {notebookVisible ? <ThinkingNotebook open onClose={() => setNotebookVisible(false)} selectedTile={selectedTile} /> : null}
    {notebookOpen ? <ThinkingNotebook compact open onClose={() => setNotebookOpen(false)} selectedTile={selectedTile} /> : null}
  </div>;
}
