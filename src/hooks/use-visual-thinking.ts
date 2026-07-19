"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ThinkingMosaic, ThinkingTile } from "@/lib/visual-thinking";
import { createVisualThinkingMosaic } from "@/services/visual-thinking-client";

const statuses = ["Gathering ideas...", "Finding evidence...", "Looking for risks...", "Connecting patterns...", "Building your Mosaic..."];

export type ThinkingPhase = "idle" | "loading" | "revealing" | "complete" | "error";

export function useVisualThinking(question?: string, enabled = true) {
  const [phase, setPhase] = useState<ThinkingPhase>("idle");
  const [status, setStatus] = useState("");
  const [mosaic, setMosaic] = useState<ThinkingMosaic>();
  const [visibleTiles, setVisibleTiles] = useState<ThinkingTile[]>([]);
  const [visibleConnections, setVisibleConnections] = useState<Array<{ source: string; target: string }>>([]);
  const runId = useRef(0);
  const requesting = useRef(false);

  const generate = useCallback(async () => {
    if (!enabled || !question?.trim() || requesting.current) return;
    requesting.current = true;
    const id = ++runId.current;
    setPhase("loading"); setStatus(statuses[0]); setMosaic(undefined); setVisibleTiles([]); setVisibleConnections([]);
    try {
      const result = await createVisualThinkingMosaic(question);
      if (id !== runId.current) return;
      setMosaic(result); setPhase("revealing");
      for (let index = 0; index < result.tiles.length; index += 1) {
        if (id !== runId.current) return;
        setStatus(statuses[Math.min(Math.floor(index / 2), statuses.length - 1)]);
        const tile = result.tiles[index];
        setVisibleTiles((current) => [...current, tile]);
        await new Promise((resolve) => window.setTimeout(resolve, 650));
        const knownIds = new Set(result.tiles.slice(0, index + 1).map((known) => known.id));
        setVisibleConnections((current) => [...current, ...tile.connections.filter((connection) => knownIds.has(connection)).map((target) => ({ source: tile.id, target }))]);
      }
      if (id === runId.current) { setStatus("Your thinking page is taking shape..."); setPhase("complete"); }
    } catch {
      if (id === runId.current) { setStatus(""); setPhase("error"); }
    } finally {
      requesting.current = false;
    }
  }, [enabled, question]);

  useEffect(() => { generate(); }, [generate]);
  return { phase, status, mosaic, visibleTiles, visibleConnections, retry: generate };
}
