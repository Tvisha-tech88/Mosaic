import type { TileKind } from "@/components/tiles";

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
};
