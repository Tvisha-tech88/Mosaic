import type { TileKind } from "@/components/tiles";

export type ThinkingTile = {
  id: string;
  title: string;
  type: TileKind;
  description: string;
  priority: number;
  connections: string[];
  x: number;
  y: number;
  notes?: string;
  evidence?: string[];
  suggestions?: string[];
};

export type ThinkingMosaic = {
  decision: string;
  summary: string;
  confidence: string;
  missing_information: string[];
  tiles: ThinkingTile[];
};

const tileKindSet = new Set<string>([
  "decision", "idea", "evidence", "question", "risk", "opportunity", "cost", "assumption", "unknown", "recommendation",
]);

export function isThinkingMosaic(value: unknown): value is ThinkingMosaic {
  if (!value || typeof value !== "object") return false;
  const mosaic = value as Partial<ThinkingMosaic>;
  return typeof mosaic.decision === "string"
    && typeof mosaic.summary === "string"
    && typeof mosaic.confidence === "string"
    && Array.isArray(mosaic.missing_information)
    && Array.isArray(mosaic.tiles)
    && mosaic.tiles.every((tile) => tile
      && typeof tile.id === "string"
      && typeof tile.title === "string"
      && typeof tile.description === "string"
      && typeof tile.priority === "number"
      && typeof tile.type === "string"
      && tileKindSet.has(tile.type)
      && Array.isArray(tile.connections)
      && typeof tile.x === "number"
      && typeof tile.y === "number");
}
