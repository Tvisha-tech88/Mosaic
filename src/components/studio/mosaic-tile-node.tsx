"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { GripVertical } from "lucide-react";
import { useEffect, useState } from "react";

import { Tile, TileBody, TileFooter, TileHeader, TileNote, TileTitle } from "@/components/tiles";
import type { MosaicTileData } from "./types";

export function MosaicTileNode({ id, data, selected, dragging }: NodeProps) {
  const tile = data as MosaicTileData;
  const [editing, setEditing] = useState<"title" | "description" | null>(null);
  const [value, setValue] = useState("");
  const begin = (field: "title" | "description") => { setValue(field === "title" ? tile.title : tile.description || tile.note || ""); setEditing(field); };
  useEffect(() => { if (!editing) return; const input = document.querySelector(`[data-tile-editor="${editing}"]`) as HTMLInputElement | HTMLTextAreaElement | null; input?.focus(); }, [editing]);


  return (
    <Tile kind={tile.kind} selected={selected} dragging={dragging} className={`w-[252px] cursor-grab active:cursor-grabbing${tile.arriving ? " tile-arriving" : ""}`}>
      <Handle type="target" position={Position.Left} className="!size-3 !border-2 !border-[#fffaf3] !bg-[#b89b82] !opacity-0 transition-opacity group-hover:!opacity-100" />
      <TileHeader kind={tile.kind} />
      <TileBody>
        {editing === "title" ? <input data-tile-editor="title" value={value} onChange={(event) => setValue(event.target.value)} onBlur={() => { tile.onUpdate?.(id, { title: value.trim() || "Untitled thought" }); setEditing(null); }} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); if (event.key === "Escape") setEditing(null); }} className="nodrag nopan w-full bg-transparent text-[15px] font-extrabold leading-5 outline-none" /> : <div className="nodrag nopan cursor-text" onDoubleClick={(event) => { event.stopPropagation(); begin("title"); }}><TileTitle>{tile.title}</TileTitle></div>}
        {editing === "description" ? <textarea data-tile-editor="description" value={value} rows={2} onChange={(event) => setValue(event.target.value)} onBlur={() => { const text = value.trim(); tile.onUpdate?.(id, { description: text, note: text }); setEditing(null); }} onKeyDown={(event) => { if (event.key === "Escape") setEditing(null); }} className="nodrag nopan mt-1.5 w-full resize-none bg-transparent text-xs leading-5 opacity-75 outline-none" /> : <div className="nodrag nopan cursor-text" onDoubleClick={(event) => { event.stopPropagation(); begin("description"); }}><TileNote className={tile.note ? undefined : "italic opacity-55"}>{tile.note || "A thought in progress"}</TileNote></div>}
        <textarea aria-label="Tile notes" value={tile.notes || ""} placeholder="Add a note…" rows={1} onChange={(event) => tile.onUpdate?.(id, { notes: event.target.value })} className="nodrag nopan mt-3 w-full resize-none border-t border-current/10 bg-transparent pt-2 text-[11px] leading-4 opacity-65 outline-none placeholder:opacity-70" />
      </TileBody>
      <TileFooter>
        <span>Open thought</span>
        <GripVertical size={14} aria-hidden="true" />
      </TileFooter>
      <Handle type="source" position={Position.Right} className="!size-3 !border-2 !border-[#fffaf3] !bg-[#b89b82] !opacity-0 transition-opacity group-hover:!opacity-100" />
    </Tile>
  );
}
