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

export type ThinkingConnection = { source: string; target: string };

export type ThinkingContinuation = {
  newTiles: ThinkingTile[];
  newConnections: ThinkingConnection[];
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

export function isThinkingContinuation(value: unknown): value is ThinkingContinuation {
  if (!value || typeof value !== "object") return false;
  const continuation = value as Partial<ThinkingContinuation>;
  return Array.isArray(continuation.newTiles)
    && Array.isArray(continuation.newConnections)
    && continuation.newTiles.every((tile) => isThinkingTile(tile))
    && continuation.newConnections.every((connection) => connection
      && typeof connection.source === "string"
      && connection.source.length > 0
      && typeof connection.target === "string"
      && connection.target.length > 0);
}

function isThinkingTile(tile: unknown): tile is ThinkingTile {
  return Boolean(tile
    && typeof tile === "object"
    && typeof (tile as ThinkingTile).id === "string"
    && (tile as ThinkingTile).id.length > 0
    && typeof (tile as ThinkingTile).title === "string"
    && typeof (tile as ThinkingTile).description === "string"
    && typeof (tile as ThinkingTile).priority === "number"
    && typeof (tile as ThinkingTile).type === "string"
    && tileKindSet.has((tile as ThinkingTile).type)
    && Array.isArray((tile as ThinkingTile).connections)
    && (tile as ThinkingTile).connections.every((connection) => typeof connection === "string")
    && typeof (tile as ThinkingTile).x === "number"
    && typeof (tile as ThinkingTile).y === "number");
}
