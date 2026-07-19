"use client";

import { addEdge, Background, Controls, MiniMap, ReactFlow, useEdgesState, useNodesState, type Connection, type Edge, type Node, type OnConnect } from "@xyflow/react";
import { Copy, Focus, MousePointer2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@xyflow/react/dist/style.css";
import { continueVisualThinking } from "@/services/visual-thinking-client";
import { useVisualThinking } from "@/hooks/use-visual-thinking";
import type { ThinkingTile } from "@/lib/visual-thinking";
import { MosaicTileNode } from "./mosaic-tile-node";
import type { MosaicTileData } from "./types";

type MosaicBoardProps = { question?: string; onSelectionChange: (tile?: Node<MosaicTileData>) => void };
const slots: Record<string, { x: number; y: number }> = { decision: { x: 520, y: 330 }, question: { x: 80, y: 70 }, unknown: { x: 80, y: 300 }, assumption: { x: 80, y: 500 }, evidence: { x: 960, y: 280 }, opportunity: { x: 960, y: 60 }, risk: { x: 960, y: 520 }, cost: { x: 270, y: 570 }, recommendation: { x: 520, y: 700 } };
function position(tile: ThinkingTile, index: number) { const base = slots[tile.type] ?? { x: 350, y: 160 }; const same = index % 3; return { x: base.x + same * 42, y: base.y + same * 50 }; }
function tileNode(tile: ThinkingTile, index: number): Node<MosaicTileData> { return { id: tile.id, type: "mosaicTile", position: position(tile, index), data: { kind: tile.type, title: tile.title, note: tile.description, description: tile.description, notes: tile.notes, evidence: tile.evidence, suggestions: tile.suggestions, priority: tile.priority, lastUpdated: new Date().toLocaleString() } }; }

export function MosaicBoard({ question, onSelectionChange }: MosaicBoardProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<MosaicTileData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [history, setHistory] = useState<Node<MosaicTileData>[][]>([]); const [future, setFuture] = useState<Node<MosaicTileData>[][]>([]);
  const [followUp, setFollowUp] = useState(""); const [continuing, setContinuing] = useState(false); const [continueError, setContinueError] = useState(false);
  const seenTiles = useRef(new Set<string>()); const seenEdges = useRef(new Set<string>());
  const { phase, status, mosaic, visibleTiles, visibleConnections, retry } = useVisualThinking(question);
  const nodeTypes = useMemo(() => ({ mosaicTile: MosaicTileNode }), []);
  const select = useCallback((node?: Node<MosaicTileData>) => { setSelectedId(node?.id); onSelectionChange(node); }, [onSelectionChange]);
  const snapshot = useCallback(() => { setHistory((current) => [...current.slice(-29), nodes]); setFuture([]); }, [nodes]);

  useEffect(() => {
    const incoming = visibleTiles.filter((tile) => !seenTiles.current.has(tile.id));
    if (!incoming.length) return;
    incoming.forEach((tile) => seenTiles.current.add(tile.id));
    setNodes((current) => [...current, ...incoming.map((tile, index) => tileNode(tile, current.length + index))]);
  }, [visibleTiles, setNodes]);
  useEffect(() => {
    const incoming = visibleConnections.filter(({ source, target }) => { const id = `${source}-${target}`; if (seenEdges.current.has(id)) return false; seenEdges.current.add(id); return true; });
    if (incoming.length) setEdges((current) => [...current, ...incoming.map(({ source, target }) => ({ id: `${source}-${target}`, source, target, type: "smoothstep", animated: true, className: "draw-in" }))]);
  }, [visibleConnections, setEdges]);

  const updateTile = useCallback((id: string, changes: Partial<MosaicTileData>) => { snapshot(); setNodes((current) => current.map((node) => node.id === id ? { ...node, data: { ...node.data, ...changes, lastUpdated: new Date().toLocaleString() } } : node)); }, [setNodes, snapshot]);
  const addTile = useCallback(() => { snapshot(); const id = `tile-${Date.now()}`; const node: Node<MosaicTileData> = { id, type: "mosaicTile", position: { x: 420, y: 180 }, data: { kind: "idea", title: "Untitled thought", note: "Give this tile a name when you are ready.", priority: 2, lastUpdated: new Date().toLocaleString() } }; setNodes((current) => [...current, node]); select(node); }, [select, setNodes, snapshot]);
  const removeSelected = useCallback(() => { if (!selectedId) return; snapshot(); setNodes((current) => current.filter((node) => node.id !== selectedId)); setEdges((current) => current.filter((edge) => edge.source !== selectedId && edge.target !== selectedId)); select(); }, [selectedId, setEdges, setNodes, select, snapshot]);
  const duplicate = useCallback(() => { const source = nodes.find((node) => node.id === selectedId); if (!source) return; snapshot(); const node = { ...source, id: `tile-${Date.now()}`, position: { x: source.position.x + 36, y: source.position.y + 42 }, data: { ...source.data, title: `${source.data.title} copy`, lastUpdated: new Date().toLocaleString() } }; setNodes((current) => [...current, node]); select(node); }, [nodes, selectedId, select, setNodes, snapshot]);
  const onConnect: OnConnect = useCallback((connection: Connection) => { snapshot(); setEdges((current) => addEdge({ ...connection, type: "smoothstep", animated: true }, current)); }, [setEdges, snapshot]);
  const undo = useCallback(() => { const previous = history.at(-1); if (!previous) return; setFuture((next) => [nodes, ...next]); setNodes(previous); setHistory((items) => items.slice(0, -1)); }, [history, nodes, setNodes]);
  const redo = useCallback(() => { const next = future[0]; if (!next) return; setHistory((items) => [...items, nodes]); setNodes(next); setFuture((items) => items.slice(1)); }, [future, nodes, setNodes]);
  useEffect(() => { const key = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); event.shiftKey ? redo() : undo(); } else if (event.key === "Backspace" && selectedId && !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)) removeSelected(); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [redo, removeSelected, selectedId, undo]);
  const continueThinking = async () => { if (!followUp.trim() || continuing) return; setContinuing(true); setContinueError(false); try { const source = nodes.map((node) => ({ id: node.id, title: node.data.title, type: node.data.kind, description: node.data.description || node.data.note || "", priority: node.data.priority || 2, connections: edges.filter((edge) => edge.source === node.id).map((edge) => edge.target), x: node.position.x, y: node.position.y, notes: node.data.notes, evidence: node.data.evidence, suggestions: node.data.suggestions })) as ThinkingTile[]; const result = await continueVisualThinking(followUp, source, edges.map(({ source, target }) => ({ source, target }))); const start = nodes.length; result.tiles.forEach((tile, index) => { window.setTimeout(() => { if (seenTiles.current.has(tile.id)) return; seenTiles.current.add(tile.id); setNodes((current) => [...current, tileNode(tile, start + index)]); window.setTimeout(() => setEdges((current) => [...current, ...tile.connections.filter((target) => [...seenTiles.current].includes(target)).map((target) => ({ id: `${tile.id}-${target}`, source: tile.id, target, type: "smoothstep", animated: true, className: "draw-in" }))]), 450); }, index * 650); }); setFollowUp(""); } catch { setContinueError(true); } finally { setContinuing(false); } };
  const selected = nodes.find((node) => node.id === selectedId);

  return <div className="canvas-paper relative h-full min-h-[560px] overflow-hidden"><ReactFlow nodes={nodes.map((node) => ({ ...node, data: { ...node.data, onUpdate: updateTile } }))} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={(_, node) => select(node)} onPaneClick={() => select()} fitView minZoom={0.2} maxZoom={1.8} defaultEdgeOptions={{ type: "smoothstep" }} proOptions={{ hideAttribution: true }}><Background gap={26} size={1} color="#e2d7c8"/><Controls showInteractive={false}/>{nodes.length > 8 ? <MiniMap className="!hidden lg:!block" pannable zoomable nodeColor="#edb6a7"/> : null}</ReactFlow>
    {(phase === "loading" || phase === "revealing") && <div className="absolute inset-0 z-10 grid place-items-center pointer-events-none"><div className="relative rotate-[-1deg] rounded-[18px_13px_20px_15px] border border-[#dfd0bf] bg-[#fffaf3] px-7 py-6 text-center shadow-[7px_9px_0_rgba(83,58,37,.08),0_18px_40px_rgba(83,58,37,.11)]"><span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#f7d96e]/70"/><Sparkles className="mx-auto text-[#d96f5d]" size={18}/><p className="mt-3 font-hand text-lg text-[#a56d57]">{status}</p></div></div>}
    {phase === "error" && <ThinkingError onRetry={retry}/>}<div className="pointer-events-none absolute bottom-5 left-5 z-10 hidden items-center gap-2 rounded-full border border-[#e5d8ca] bg-[#fffaf2]/95 px-3 py-1.5 text-xs font-bold text-[#8a7d72] shadow-sm sm:flex"><MousePointer2 size={13}/> Drag to pan · scroll to zoom</div>
    <div className="absolute bottom-5 right-5 z-10 flex gap-2"><button onClick={duplicate} className="rounded-full border border-[#e1d3c4] bg-[#fffaf2] p-2.5 text-[#816f62] shadow-sm" aria-label="Duplicate selected tile"><Copy size={16}/></button><button onClick={removeSelected} className="rounded-full border border-[#e1d3c4] bg-[#fffaf2] p-2.5 text-[#816f62] shadow-sm" aria-label="Delete selected tile"><Trash2 size={16}/></button><button className="hidden rounded-full border border-[#e1d3c4] bg-[#fffaf2] p-2.5 text-[#816f62] shadow-sm sm:block" aria-label="Focus board"><Focus size={17}/></button><button onClick={addTile} className="inline-flex items-center gap-2 rounded-[13px_10px_14px_11px] bg-[#d96f5d] px-3.5 py-2.5 text-sm font-black text-white shadow-[0_3px_0_#b9574a]"><Plus size={16}/> Add tile</button></div>
    <div className="absolute left-5 top-5 z-10 w-[min(320px,calc(100%-40px))] rounded-[14px_10px_15px_11px] border border-[#e2d3c1] bg-[#fffaf3]/95 p-3 shadow-sm"><p className="font-hand text-sm text-[#9b7b65]">Continue Thinking</p><input value={followUp} onChange={(event) => setFollowUp(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") continueThinking(); }} placeholder="What else should we explore?" className="mt-2 w-full bg-transparent text-sm outline-none placeholder:text-[#a9998b]" />{continueError ? <button onClick={continueThinking} className="mt-2 text-xs font-bold text-[#b16f59]">Let&apos;s continue where we left off. Retry</button> : null}</div>
  </div>;
}
function ThinkingError({ onRetry }: { onRetry: () => void }) { return <div className="absolute inset-0 z-20 grid place-items-center px-6"><section className="relative max-w-sm rotate-[-1deg] rounded-[18px_13px_20px_15px] border border-[#dfd0bf] bg-[#fffaf3] p-7 text-center shadow-[7px_9px_0_rgba(83,58,37,.08),0_18px_40px_rgba(83,58,37,.11)]"><span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#f7d96e]/70"/><p className="font-hand text-xl text-[#a56d57]">I got interrupted while thinking.</p><p className="mt-2 text-sm text-[#6c5c51]">Let&apos;s continue where we left off.</p><button onClick={onRetry} className="mt-5 rounded-[12px_9px_13px_10px] bg-[#d96f5d] px-4 py-2.5 text-sm font-black text-white shadow-[0_3px_0_#b9574a]">Retry</button></section></div>; }
