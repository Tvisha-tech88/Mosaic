"use client";

import { GripVertical, MousePointer2, Move, Paperclip } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import {
  Tile,
  TileBody,
  TileFooter,
  TileHeader,
  TileNote,
  TileTitle,
  tileKinds,
  type TileKind,
} from "./tile";

type TileExample = {
  title: string;
  note: string;
  footer: string;
  detail: string;
};

const examples: Record<TileKind, TileExample> = {
  decision: { title: "Ship the guided canvas first", note: "It gives first-time thinkers a clear place to begin.", footer: "Approved · Today", detail: "Pinned index card" },
  idea: { title: "Let tiles collect a little dust", note: "A workspace should show the life of an idea, not hide it.", footer: "Mara · 2 notes", detail: "Yellow sticky note" },
  evidence: { title: "7 of 9 interviews asked for a visual map", note: "The need appears before users can name the solution.", footer: "Research · 09:42", detail: "Polaroid reference" },
  question: { title: "Where does an unfinished thought belong?", note: "Keep it visible without making it feel like a task.", footer: "Open question", detail: "Ruled notebook page" },
  risk: { title: "A blank canvas could feel too open", note: "Offer a gentle prompt before the first tile arrives.", footer: "Watch closely", detail: "Torn lavender paper" },
  opportunity: { title: "Turn conversations into a living wall", note: "The arrangement itself can reveal the next best question.", footer: "High potential", detail: "Translucent green paper" },
  cost: { title: "Prototype motion system", note: "3 days design + 2 days implementation", footer: "$2,400 estimate", detail: "Workshop receipt" },
  assumption: { title: "People will recognise material cues", note: "Paper textures should signal meaning before labels do.", footer: "To validate", detail: "Vellum working note" },
  unknown: { title: "How much structure is enough?", note: "We need a boundary that still feels generously open.", footer: "Unresolved", detail: "Folded field note" },
  recommendation: { title: "Start with three suggested prompts", note: "Invite a thought, a question, and one piece of evidence.", footer: "Recommended", detail: "Cream paper + stamp" },
};

export function TileGallery() {
  const [selected, setSelected] = useState<TileKind>("decision");

  return (
    <main className="min-h-screen overflow-hidden bg-[#eee6d9] px-5 py-10 text-[#392f29] sm:px-9 lg:px-14">
      <section className="mx-auto max-w-7xl">
        <header className="relative overflow-hidden rounded-[28px_20px_31px_23px] border border-[#d8cab9] bg-[#fffaf1] px-7 py-8 shadow-[5px_7px_0_rgba(94,69,46,.1)] sm:px-10">
          <span aria-hidden="true" className="absolute -right-8 -top-8 size-32 rounded-full border-[18px] border-[#f2d5a7]/40" />
          <p className="font-hand text-sm font-bold uppercase tracking-[.18em] text-[#a77957]">Mosaic / Internal material library</p>
          <div className="mt-4 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-4xl leading-none sm:text-5xl">Tile stationery catalogue</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#74675d]">A working board for reviewing paper materials, attachments, and small interaction states. Every sample is the shared production Tile component.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-full border border-[#dfd2c2] bg-[#f9f1e5] px-4 py-2 text-xs font-bold text-[#75655a]">
              <Move size={14} aria-hidden="true" /> Drag a tile to test its paper movement
            </div>
          </div>
        </header>

        <section aria-label="Tile interaction legend" className="mt-7 flex flex-wrap gap-3 text-xs font-bold text-[#695a50]">
          <Legend icon={<MousePointer2 size={14} />} label="Hover to lift" />
          <Legend icon={<Paperclip size={14} />} label="Attachments vary by material" />
          <Legend icon={<GripVertical size={14} />} label="Click to select · Drag to move" />
        </section>

        <section aria-label="Tile variants" className="mt-7 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
          {tileKinds.map((kind) => {
            const example = examples[kind];
            return (
              <article key={kind} className="group relative min-h-80 rounded-[20px_14px_22px_16px] border border-dashed border-[#cfbfab] bg-[#f8f2e8]/70 p-6 pt-9">
                <span className="absolute left-5 top-4 font-hand text-xs font-bold uppercase tracking-[.14em] text-[#aa9582]">{example.detail}</span>
                <Tile
                  kind={kind}
                  selected={selected === kind}
                  draggable
                  onSelect={setSelected}
                  className={cn("mx-auto w-full max-w-[290px] cursor-grab", kind === "risk" && "mt-1")}
                >
                  <TileHeader kind={kind} />
                  <TileBody>
                    <TileTitle>{example.title}</TileTitle>
                    <TileNote>{example.note}</TileNote>
                  </TileBody>
                  <TileFooter>
                    <span>{example.footer}</span>
                    <GripVertical aria-hidden="true" size={14} />
                  </TileFooter>
                </Tile>
              </article>
            );
          })}
        </section>

        <section className="mt-14 rounded-[22px_17px_25px_19px] border border-[#d7c8b6] bg-[#fffaf2] px-6 py-5 text-sm leading-6 text-[#73665b] shadow-[3px_5px_0_rgba(94,69,46,.08)]">
          <p><strong className="text-[#483b33]">Selection preview:</strong> click a sample to move the warm, low-key selection treatment. The currently selected tile is <span className="font-bold text-[#9c674c]">{examples[selected].title}</span>.</p>
        </section>
      </section>
    </main>
  );
}

function Legend({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <span className="inline-flex items-center gap-2 rounded-full border border-[#d6c6b4] bg-[#fffaf2] px-3 py-1.5 shadow-[1px_2px_0_rgba(94,69,46,.07)]">{icon}{label}</span>;
}
