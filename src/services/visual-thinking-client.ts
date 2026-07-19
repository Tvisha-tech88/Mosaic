import type { ThinkingMosaic, ThinkingTile } from "@/lib/visual-thinking";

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

export async function continueVisualThinking(question: string, tiles: ThinkingTile[], relationships: Array<{ source: string; target: string }>): Promise<ThinkingMosaic> {
  const response = await fetch("/api/visual-thinking", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, tiles, relationships, followUp: true }) });
  if (!response.ok) throw new Error("Follow-up thinking failed");
  return response.json() as Promise<ThinkingMosaic>;
}
