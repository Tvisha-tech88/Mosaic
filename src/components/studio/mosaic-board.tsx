"use client";

import { addEdge, Background, Controls, MiniMap, ReactFlow, useEdgesState, useNodesState, type Connection, type Edge, type Node, type OnConnect } from "@xyflow/react";
import { Copy, MousePointer2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@xyflow/react/dist/style.css";
import { continueVisualThinking } from "@/services/visual-thinking-client";
import { useVisualThinking } from "@/hooks/use-visual-thinking";
import type { ThinkingConnection, ThinkingTile } from "@/lib/visual-thinking";
import { MosaicTileNode } from "./mosaic-tile-node";
import { tileKinds, type TileKind } from "@/components/tiles";
import type { MosaicTileData } from "./types";
import type { StoredMosaic } from "@/services/mosaic-storage";

type MosaicBoardProps = { question?: string; initialBoard: StoredMosaic; onBoardChange: (changes: Pick<StoredMosaic, "nodes" | "edges" | "selectedId" | "mosaicSummary">) => void; onSelectionChange: (tile?: Node<MosaicTileData>) => void };
type BoardSnapshot = { nodes: Node<MosaicTileData>[]; edges: Edge[] };
type TileMenu = { x: number; y: number; id: string };
const slots: Record<string, { x: number; y: number }> = { decision: { x: 520, y: 330 }, question: { x: 80, y: 70 }, unknown: { x: 80, y: 300 }, assumption: { x: 80, y: 500 }, evidence: { x: 960, y: 280 }, opportunity: { x: 960, y: 60 }, risk: { x: 960, y: 520 }, cost: { x: 270, y: 570 }, recommendation: { x: 520, y: 700 } };
function position(tile: ThinkingTile, index: number) { const base = slots[tile.type] ?? { x: 350, y: 160 }; const same = index % 3; return { x: base.x + same * 42, y: base.y + same * 50 }; }
function tileNode(tile: ThinkingTile, index: number, onUpdate: MosaicTileData["onUpdate"], tilePosition = position(tile, index), arriving = false): Node<MosaicTileData> { const now = new Date().toLocaleString(); return { id: tile.id, type: "mosaicTile", position: tilePosition, data: { kind: tile.type, title: tile.title, note: tile.description, description: tile.description, notes: tile.notes, evidence: tile.evidence, suggestions: tile.suggestions, priority: tile.priority, arriving, createdAt: now, lastUpdated: now, lastAiUpdated: now, onUpdate } }; }
function placeContinuationTile(id: string, connections: ThinkingConnection[], knownNodes: Node<MosaicTileData>[], fallback?: Node<MosaicTileData>) {
  const byId = new Map(knownNodes.map((node) => [node.id, node]));
  const linkedId = connections.find((edge) => edge.source === id && byId.has(edge.target))?.target ?? connections.find((edge) => edge.target === id && byId.has(edge.source))?.source;
  const parent = (linkedId ? byId.get(linkedId) : undefined) ?? fallback ?? knownNodes[0];
  const center = parent?.position ?? { x: 520, y: 330 };
  const siblingCount = connections.filter((edge) => edge.source === parent?.id || edge.target === parent?.id).length;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const angle = ((siblingCount + attempt) * 52 - 70) * (Math.PI / 180);
    const radius = 310 + Math.floor(attempt / 6) * 105;
    const candidate = { x: Math.round(center.x + Math.cos(angle) * radius), y: Math.round(center.y + Math.sin(angle) * radius) };
    const overlaps = knownNodes.some((node) => Math.abs(node.position.x - candidate.x) < 270 && Math.abs(node.position.y - candidate.y) < 180);
    if (!overlaps) return candidate;
  }
  return { x: center.x + 330, y: center.y + 210 };
}

export function MosaicBoard({ question, initialBoard, onBoardChange, onSelectionChange }: MosaicBoardProps) {
  const initialNodes = useRef(initialBoard.nodes.map((node) => ({ ...node, data: { ...node.data } } as Node<MosaicTileData>)));
  const initialEdges = useRef(initialBoard.edges);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<MosaicTileData>>(initialNodes.current);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges.current);
  const [selectedId, setSelectedId] = useState<string | undefined>(initialBoard.selectedId);
  const [history, setHistory] = useState<BoardSnapshot[]>([]); const [future, setFuture] = useState<BoardSnapshot[]>([]);
  const [menu, setMenu] = useState<TileMenu>(); const [pickerOpen, setPickerOpen] = useState(false);
  const [followUp, setFollowUp] = useState(""); const [continuing, setContinuing] = useState(false); const [failedFollowUp, setFailedFollowUp] = useState<string>();
  const seenTiles = useRef(new Set<string>()); const seenEdges = useRef(new Set<string>());
  const updateTileRef = useRef<(id: string, changes: Partial<MosaicTileData>) => void>(() => undefined);
  const handleTileUpdate = useCallback((id: string, changes: Partial<MosaicTileData>) => updateTileRef.current(id, changes), []);
  const shouldGenerate = useRef(initialNodes.current.length === 0 && !initialBoard.mosaicSummary && Boolean(question?.trim())).current;
  const { phase, status, mosaic, visibleTiles, visibleConnections, retry } = useVisualThinking(question, shouldGenerate);
  const nodeTypes = useMemo(() => ({ mosaicTile: MosaicTileNode }), []);
  const notifySelection = useCallback((node?: Node<MosaicTileData>) => {
    if (!node) { onSelectionChange(undefined); return; }
    const relatedTileIds = edges.filter((edge) => edge.source === node.id || edge.target === node.id).map((edge) => edge.source === node.id ? edge.target : edge.source);
    const relatedTileLinks = relatedTileIds.map((id) => ({ id, title: nodes.find((item) => item.id === id)?.data.title || "Untitled thought" }));
    onSelectionChange({ ...node, data: { ...node.data, relatedTileIds, relatedTileLinks, onSelect: (id) => { const target = nodes.find((item) => item.id === id); if (target) { setSelectedId(id); notifySelection(target); } } } });
  }, [edges, nodes, onSelectionChange]);
  const select = useCallback((node?: Node<MosaicTileData>) => { setSelectedId(node?.id); notifySelection(node); }, [notifySelection]);
  useEffect(() => { notifySelection(nodes.find((node) => node.id === selectedId)); }, [nodes, notifySelection, selectedId]);
  const snapshot = useCallback(() => { setHistory((current) => [...current.slice(-29), { nodes, edges }]); setFuture([]); }, [nodes, edges]);

  useEffect(() => {
    const incoming = visibleTiles.filter((tile) => !seenTiles.current.has(tile.id));
    if (!incoming.length) return;
    incoming.forEach((tile) => seenTiles.current.add(tile.id));
    setNodes((current) => [...current, ...incoming.map((tile, index) => tileNode(tile, current.length + index, handleTileUpdate))]);
  }, [handleTileUpdate, visibleTiles, setNodes]);
  useEffect(() => {
    const incoming = visibleConnections.filter(({ source, target }) => { const id = `${source}-${target}`; if (seenEdges.current.has(id)) return false; seenEdges.current.add(id); return true; });
    if (incoming.length) setEdges((current) => [...current, ...incoming.map(({ source, target }) => ({ id: `${source}-${target}`, source, target, type: "smoothstep", animated: true, className: "draw-in" }))]);
  }, [visibleConnections, setEdges]);
  useEffect(() => {
    onBoardChange({ nodes: nodes.map((node) => ({ ...node, data: { ...node.data, onUpdate: undefined, onSelect: undefined, relatedTileLinks: undefined } })), edges, selectedId, mosaicSummary: mosaic?.summary ?? initialBoard.mosaicSummary ?? question });
  }, [edges, initialBoard.mosaicSummary, mosaic?.summary, nodes, onBoardChange, question, selectedId]);

  const updateTile = useCallback((id: string, changes: Partial<MosaicTileData>) => { setNodes((current) => current.map((node) => node.id === id ? { ...node, data: { ...node.data, ...changes, lastUpdated: new Date().toLocaleString() } } : node)); }, [setNodes]);
  updateTileRef.current = updateTile;
  useEffect(() => {
    setNodes((current) => current.map((node) => node.data.onUpdate ? node : { ...node, data: { ...node.data, onUpdate: handleTileUpdate } }));
  }, [handleTileUpdate, setNodes]);
  const addTile = useCallback((kind: TileKind) => { snapshot(); const id = `tile-${crypto.randomUUID()}`; const now = new Date().toLocaleString(); const node: Node<MosaicTileData> = { id, type: "mosaicTile", position: { x: 420, y: 180 }, data: { kind, title: `Untitled ${kind}`, note: "Give this tile a name when you are ready.", priority: 2, createdAt: now, lastUpdated: now, onUpdate: handleTileUpdate } }; setNodes((current) => [...current, node]); select(node); setPickerOpen(false); }, [handleTileUpdate, select, setNodes, snapshot]);
  const removeTile = useCallback((id?: string) => { if (!id) return; snapshot(); setNodes((current) => current.filter((node) => node.id !== id)); setEdges((current) => current.filter((edge) => edge.source !== id && edge.target !== id)); select(); }, [setEdges, setNodes, select, snapshot]);
  const removeSelected = useCallback(() => removeTile(selectedId), [removeTile, selectedId]);
  const duplicateTile = useCallback((id?: string) => { const source = nodes.find((node) => node.id === id); if (!source) return; snapshot(); const node = { ...source, id: `tile-${crypto.randomUUID()}`, position: { x: source.position.x + 36, y: source.position.y + 42 }, data: { ...source.data, title: `${source.data.title} copy`, lastUpdated: new Date().toLocaleString() } }; setNodes((current) => [...current, node]); select(node); }, [nodes, select, setNodes, snapshot]);
  const duplicate = useCallback(() => duplicateTile(selectedId), [duplicateTile, selectedId]);
  const changeType = useCallback((id: string, kind: TileKind) => { snapshot(); updateTile(id, { kind }); setMenu(undefined); }, [snapshot, updateTile]);
  const rename = useCallback((id: string) => { const node = nodes.find((item) => item.id === id); if (!node) return; const title = window.prompt("Rename tile", node.data.title); if (title?.trim()) { snapshot(); updateTile(id, { title: title.trim() }); } setMenu(undefined); }, [nodes, snapshot, updateTile]);
  const onConnect: OnConnect = useCallback((connection: Connection) => { if (!connection.source || !connection.target || connection.source === connection.target || edges.some((edge) => edge.source === connection.source && edge.target === connection.target && edge.sourceHandle === connection.sourceHandle && edge.targetHandle === connection.targetHandle)) return; snapshot(); setEdges((current) => addEdge({ ...connection, type: "smoothstep", animated: true }, current)); }, [edges, setEdges, snapshot]);
  const undo = useCallback(() => { const previous = history.at(-1); if (!previous) return; setFuture((next) => [{ nodes, edges }, ...next]); setNodes(previous.nodes); setEdges(previous.edges); setHistory((items) => items.slice(0, -1)); }, [edges, history, nodes, setEdges, setNodes]);
  const redo = useCallback(() => { const next = future[0]; if (!next) return; setHistory((items) => [...items, { nodes, edges }]); setNodes(next.nodes); setEdges(next.edges); setFuture((items) => items.slice(1)); }, [edges, future, nodes, setEdges, setNodes]);
  useEffect(() => { const key = (event: KeyboardEvent) => { const editing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement; if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); event.shiftKey ? redo() : undo(); } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y" && !editing) { event.preventDefault(); redo(); } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d" && selectedId && !editing) { event.preventDefault(); duplicate(); } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a" && !editing) { event.preventDefault(); setNodes((current) => current.map((node) => ({ ...node, selected: true }))); } else if ((event.key === "Delete" || event.key === "Backspace") && selectedId && !editing) { event.preventDefault(); removeSelected(); } else if (event.key === "Escape" && !editing) { setMenu(undefined); select(); } }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [duplicate, redo, removeSelected, selectedId, select, setNodes, undo]);
  const continueThinking = async (retryQuestion?: string) => {
    const submittedQuestion = (retryQuestion ?? followUp).trim();
    const boardSummary =
  mosaic?.summary ?? initialBoard.mosaicSummary;

if (
  !submittedQuestion ||
  continuing ||
  !question ||
  !boardSummary
) {
  return;
}
    setContinuing(true); setFailedFollowUp(undefined);
    try {
      const currentConnections = edges.map(({ source, target }) => ({ source, target }));
      const result = await continueVisualThinking(submittedQuestion, {
  originalQuestion: question,
  mosaicSummary: boardSummary,
  tiles: nodes.map((node) => ({
    id: node.id,
    title: node.data.title,
    type: node.data.kind,
  })),
  connections: currentConnections,
  selectedTileId: selectedId,
});
      const knownIds = new Set(nodes.map((node) => node.id));
      const newTiles = result.newTiles.filter((tile) => !knownIds.has(tile.id) && !seenTiles.current.has(tile.id) && (knownIds.add(tile.id), true));
      const allKnownIds = new Set([...nodes.map((node) => node.id), ...newTiles.map((tile) => tile.id)]);
      const edgeIds = new Set(edges.map((edge) => `${edge.source}-${edge.target}`));
      const newTileIds = new Set(newTiles.map((tile) => tile.id));
      const newConnections = result.newConnections.filter((edge) => {
        const edgeId = `${edge.source}-${edge.target}`;
        if (edgeIds.has(edgeId) || !allKnownIds.has(edge.source) || !allKnownIds.has(edge.target) || (!newTileIds.has(edge.source) && !newTileIds.has(edge.target))) return false;
        edgeIds.add(edgeId); return true;
      });
      if (newTiles.length) {
        snapshot();
        const fallback = nodes.find((node) => node.id === selectedId);
        const placed = [...nodes];
        const appended = newTiles.map((tile, index) => {
          const node = tileNode(tile, nodes.length + index, handleTileUpdate, placeContinuationTile(tile.id, newConnections, placed, fallback), true);
          placed.push(node); seenTiles.current.add(tile.id); return node;
        });
        setNodes((current) => [...current, ...appended]);
        window.setTimeout(() => setEdges((current) => {
          const currentEdgeIds = new Set(current.map((edge) => `${edge.source}-${edge.target}`));
          return [...current, ...newConnections.filter((edge) => !currentEdgeIds.has(`${edge.source}-${edge.target}`)).map((edge) => ({ id: `${edge.source}-${edge.target}`, ...edge, type: "smoothstep", animated: true, className: "draw-in" }))];
        }), 350);
      }
      setFollowUp("");
    } catch { setFailedFollowUp(submittedQuestion); } finally { setContinuing(false); }
  };
  const selected = nodes.find((node) => node.id === selectedId);

  return <div className="canvas-paper relative h-full min-h-[560px] overflow-hidden"><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={(_, node) => select(node)} onNodeContextMenu={(event, node) => { event.preventDefault(); select(node); setMenu({ x: event.clientX, y: event.clientY, id: node.id }); }} onNodeDragStart={() => snapshot()} onPaneClick={() => { setMenu(undefined); select(); }} fitView minZoom={0.2} maxZoom={1.8} defaultEdgeOptions={{ type: "smoothstep" }} proOptions={{ hideAttribution: true }}><Background gap={26} size={1} color="#e2d7c8"/><Controls showInteractive={false}/>{nodes.length > 8 ? <MiniMap className="!hidden lg:!block" pannable zoomable nodeColor="#edb6a7"/> : null}</ReactFlow>
    {(phase === "loading" || phase === "revealing") && <div className="absolute inset-0 z-10 grid place-items-center pointer-events-none"><div className="relative rotate-[-1deg] rounded-[18px_13px_20px_15px] border border-[#dfd0bf] bg-[#fffaf3] px-7 py-6 text-center shadow-[7px_9px_0_rgba(83,58,37,.08),0_18px_40px_rgba(83,58,37,.11)]"><span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#f7d96e]/70"/><Sparkles className="mx-auto text-[#d96f5d]" size={18}/><p className="mt-3 font-hand text-lg text-[#a56d57]">{status}</p></div></div>}
    {phase === "error" && <ThinkingError onRetry={retry}/>}<div className="pointer-events-none absolute bottom-5 left-5 z-10 hidden items-center gap-2 rounded-full border border-[#e5d8ca] bg-[#fffaf2]/95 px-3 py-1.5 text-xs font-bold text-[#8a7d72] shadow-sm sm:flex"><MousePointer2 size={13}/> Drag to pan · scroll to zoom</div>
    {menu ? <TileContextMenu menu={menu} onRename={() => rename(menu.id)} onDuplicate={() => { duplicateTile(menu.id); setMenu(undefined); }} onDelete={() => { removeTile(menu.id); setMenu(undefined); }} onChangeType={(kind) => changeType(menu.id, kind)} onPin={() => { updateTile(menu.id, { priority: nodes.find((node) => node.id === menu.id)?.data.priority === 1 ? 2 : 1 }); setMenu(undefined); }} onCancel={() => setMenu(undefined)} /> : null}
    <div className="absolute bottom-5 right-5 z-10 flex gap-2"><button onClick={duplicate} disabled={!selected} className="rounded-full border border-[#e1d3c4] bg-[#fffaf2] p-2.5 text-[#816f62] shadow-sm disabled:cursor-not-allowed disabled:opacity-45" aria-label="Duplicate selected tile"><Copy size={16}/></button><button onClick={removeSelected} disabled={!selected} className="rounded-full border border-[#e1d3c4] bg-[#fffaf2] p-2.5 text-[#816f62] shadow-sm disabled:cursor-not-allowed disabled:opacity-45" aria-label="Delete selected tile"><Trash2 size={16}/></button><div className="relative"><button onClick={() => setPickerOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-[13px_10px_14px_11px] bg-[#d96f5d] px-3.5 py-2.5 text-sm font-black text-white shadow-[0_3px_0_#b9574a]"><Plus size={16}/> Add tile</button>{pickerOpen ? <div className="absolute bottom-[calc(100%+10px)] right-0 grid w-[min(28rem,calc(100vw-2rem))] grid-cols-1 gap-x-4 gap-y-3 rounded-[14px_10px_15px_11px] border border-[#e1d3c4] bg-[#fffaf3] p-4 shadow-[0_8px_24px_rgba(73,52,35,.15)] min-[600px]:grid-cols-2">{tileKinds.map((kind) => <button key={kind} onClick={() => addTile(kind)} className="flex min-h-11 min-w-0 w-full items-center rounded-[9px_7px_10px_8px] px-3 py-2 text-left text-xs font-bold capitalize text-[#67574c] hover:bg-[#f3ebe1]">{kind}</button>)}</div> : null}</div></div>
    <div className="absolute left-5 top-5 z-10 w-[min(320px,calc(100%-40px))] rounded-[14px_10px_15px_11px] border border-[#e2d3c1] bg-[#fffaf3]/95 p-3 shadow-sm"><p className="font-hand text-sm text-[#9b7b65]">Continue Thinking</p><div className="mt-2 flex gap-2"><input value={followUp} onChange={(event) => setFollowUp(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") continueThinking(); }} placeholder="What else should we explore?" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a9998b]" /><button onClick={() => continueThinking()} disabled={continuing || !followUp.trim()} className="rounded-[8px_6px_9px_7px] bg-[#d96f5d] px-2.5 text-xs font-black text-white disabled:opacity-50">{continuing ? "Thinking..." : "Continue"}</button></div>{failedFollowUp ? <div className="relative mt-3 rotate-[-1deg] rounded-[4px_7px_5px_6px] bg-[#f7d96e]/70 px-3 py-2 shadow-sm"><p className="font-hand text-sm text-[#7a6436]">I couldn&apos;t finish exploring that thought.</p><button onClick={() => continueThinking(failedFollowUp)} className="mt-1 text-xs font-bold text-[#9b604d]">Retry</button></div> : null}</div>
  </div>;
}
function TileContextMenu({ menu, onRename, onDuplicate, onDelete, onChangeType, onPin, onCancel }: { menu: TileMenu; onRename: () => void; onDuplicate: () => void; onDelete: () => void; onChangeType: (kind: TileKind) => void; onPin: () => void; onCancel: () => void }) {
  const [typesOpen, setTypesOpen] = useState(false);
  return <div style={{ left: menu.x, top: menu.y }} className="fixed z-50 w-44 rounded-[12px_9px_13px_10px] border border-[#dfd0bf] bg-[#fffaf3] p-1.5 text-sm text-[#5f5045] shadow-[0_10px_28px_rgba(73,52,35,.18)]"><button onClick={onRename} className="w-full rounded-md px-3 py-2 text-left hover:bg-[#f3ebe1]">Rename</button><button onClick={onDuplicate} className="w-full rounded-md px-3 py-2 text-left hover:bg-[#f3ebe1]">Duplicate</button><button onClick={onDelete} className="w-full rounded-md px-3 py-2 text-left hover:bg-[#f3ebe1]">Delete</button><div className="relative"><button onClick={() => setTypesOpen((open) => !open)} className="w-full rounded-md px-3 py-2 text-left hover:bg-[#f3ebe1]">Change Tile Type</button>{typesOpen ? <div className="absolute bottom-0 left-[calc(100%+6px)] grid w-40 grid-cols-2 gap-1 rounded-[12px_9px_13px_10px] border border-[#dfd0bf] bg-[#fffaf3] p-1.5 shadow-[0_10px_28px_rgba(73,52,35,.18)]">{tileKinds.map((kind) => <button key={kind} onClick={() => onChangeType(kind)} className="rounded px-2 py-1.5 text-left text-xs capitalize hover:bg-[#f3ebe1]">{kind}</button>)}</div> : null}</div><button onClick={onPin} className="w-full rounded-md px-3 py-2 text-left hover:bg-[#f3ebe1]">Pin / Unpin</button><button onClick={onCancel} className="w-full rounded-md px-3 py-2 text-left text-[#9b7b65] hover:bg-[#f3ebe1]">Cancel</button></div>;
}
function ThinkingError({ onRetry }: { onRetry: () => void }) { return <div className="absolute inset-0 z-20 grid place-items-center px-6"><section className="relative max-w-sm rotate-[-1deg] rounded-[18px_13px_20px_15px] border border-[#dfd0bf] bg-[#fffaf3] p-7 text-center shadow-[7px_9px_0_rgba(83,58,37,.08),0_18px_40px_rgba(83,58,37,.11)]"><span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#f7d96e]/70"/><p className="font-hand text-xl text-[#a56d57]">I got interrupted while thinking.</p><p className="mt-2 text-sm text-[#6c5c51]">Let&apos;s continue where we left off.</p><button onClick={onRetry} className="mt-5 rounded-[12px_9px_13px_10px] bg-[#d96f5d] px-4 py-2.5 text-sm font-black text-white shadow-[0_3px_0_#b9574a]">Retry</button></section></div>; }
