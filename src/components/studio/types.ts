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
  questions?: string[];
  actionItems?: MosaicActionItem[];
  priority?: number;
  createdAt?: string;
  lastUpdated?: string;
  lastAiUpdated?: string;
  relatedTileIds?: string[];
  relatedTileLinks?: Array<{ id: string; title: string }>;
  arriving?: boolean;
  onUpdate?: (id: string, changes: Partial<MosaicTileData>) => void;
  onSelect?: (id: string) => void;
};

export type MosaicActionItem = { id: string; text: string; completed: boolean };

export type MosaicNode = Node<MosaicTileData>;
