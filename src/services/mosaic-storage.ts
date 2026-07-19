import type { Edge, Node } from "@xyflow/react";
import type { MosaicTileData } from "@/components/studio/types";

const STORAGE_KEY = "mosaic.boards.v1";

export type StoredTileData = Omit<MosaicTileData, "onUpdate" | "onSelect" | "relatedTileLinks">;
export type StoredMosaic = {
  id: string;
  title: string;
  originalQuestion: string;
  createdAt: string;
  updatedAt: string;
  nodes: Node<StoredTileData>[];
  edges: Edge[];
  selectedId?: string;
  mosaicSummary?: string;
};

export type MosaicSummary = Pick<StoredMosaic, "id" | "title" | "updatedAt"> & { tileCount: number };

function readAll(): StoredMosaic[] {
  if (typeof window === "undefined") return [];
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    const boards: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(boards) ? boards as StoredMosaic[] : [];
  } catch {
    return [];
  }
}

function writeAll(boards: StoredMosaic[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
}

/** Browser-backed repository. Its API intentionally mirrors a future remote repository. */
export const mosaicStorage = {
  list(): MosaicSummary[] {
    return readAll().map(({ id, title, updatedAt, nodes }) => ({ id, title, updatedAt, tileCount: nodes.length })).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  get(id: string) {
    return readAll().find((board) => board.id === id);
  },
  create(originalQuestion = ""): StoredMosaic {
    const now = new Date().toISOString();
    const board: StoredMosaic = { id: crypto.randomUUID(), title: originalQuestion.trim() || "Untitled Mosaic", originalQuestion, createdAt: now, updatedAt: now, nodes: [], edges: [] };
    writeAll([board, ...readAll()]);
    return board;
  },
  save(board: StoredMosaic) {
    const boards = readAll();
    const index = boards.findIndex((item) => item.id === board.id);
    const next = { ...board, updatedAt: new Date().toISOString() };
    if (index === -1) boards.unshift(next); else boards[index] = next;
    writeAll(boards);
    return next;
  },
  remove(id: string) {
    writeAll(readAll().filter((board) => board.id !== id));
  },
};
