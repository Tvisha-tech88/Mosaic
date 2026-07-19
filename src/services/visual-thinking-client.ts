import type { ThinkingConnection, ThinkingContinuation, ThinkingMosaic, ThinkingTile } from "@/lib/visual-thinking";
import type { TileKind } from "@/components/tiles";

export async function createVisualThinkingMosaic(question: string, signal?: AbortSignal): Promise<ThinkingMosaic> {
  const response = await fetch("/api/visual-thinking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    signal,
  });
  if (!response.ok) throw new Error("Visual thinking generation failed");
  return response.json() as Promise<ThinkingMosaic>;
}

export type ContinuationContext = {
  originalQuestion: string;
  mosaicSummary: string;
  tiles: Array<Pick<ThinkingTile, "id" | "title"> & { type: TileKind }>;
  connections: ThinkingConnection[];
  selectedTileId?: string;
};

export async function continueVisualThinking(followUpQuestion: string, context: ContinuationContext): Promise<ThinkingContinuation> {
  const response = await fetch("/api/visual-thinking", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ followUpQuestion, ...context, followUp: true }) });
  if (!response.ok) throw new Error("Follow-up thinking failed");
  return response.json() as Promise<ThinkingContinuation>;
}
