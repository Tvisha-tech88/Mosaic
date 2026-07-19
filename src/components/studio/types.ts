import type { TileKind } from "@/components/tiles";
import type { Node } from "@xyflow/react";

export type MosaicTileData = {
  kind: TileKind;
  title: string;
  note?: string;
  description?: string;
  notes?: string;
  evidence?: string[];
  relatedTiles?: string[];
  suggestions?: string[];
  priority?: number;
  lastUpdated?: string;
  arriving?: boolean;
  onUpdate?: (id: string, changes: Partial<MosaicTileData>) => void;
};

export type MosaicNode = Node<MosaicTileData>;
