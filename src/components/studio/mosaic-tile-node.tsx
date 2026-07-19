"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { GripVertical } from "lucide-react";

import { Tile, TileBody, TileFooter, TileHeader, TileNote, TileTitle } from "@/components/tiles";
import type { MosaicTileData } from "./types";

export function MosaicTileNode({ data, selected, dragging }: NodeProps) {
  const tile = data as MosaicTileData;

  return (
    <Tile kind={tile.kind} selected={selected} dragging={dragging} className="w-[252px] cursor-grab active:cursor-grabbing">
      <Handle type="target" position={Position.Left} className="!size-3 !border-2 !border-[#fffaf3] !bg-[#b89b82] !opacity-0 transition-opacity group-hover:!opacity-100" />
      <TileHeader kind={tile.kind} />
      <TileBody>
        <TileTitle>{tile.title}</TileTitle>
        {tile.note ? <TileNote>{tile.note}</TileNote> : <TileNote className="italic opacity-55">A thought in progress</TileNote>}
      </TileBody>
      <TileFooter>
        <span>Open thought</span>
        <GripVertical size={14} aria-hidden="true" />
      </TileFooter>
      <Handle type="source" position={Position.Right} className="!size-3 !border-2 !border-[#fffaf3] !bg-[#b89b82] !opacity-0 transition-opacity group-hover:!opacity-100" />
    </Tile>
  );
}
