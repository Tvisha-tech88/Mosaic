"use client";

import { ChevronDown, Check, FileText, Lightbulb, Link2, PanelRightClose, Paperclip, Plus, Sparkles, StickyNote, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Node } from "@xyflow/react";
import { cn } from "@/lib/utils";
import type { MosaicActionItem, MosaicTileData } from "./types";

type Props = { open: boolean; onClose: () => void; selectedTile?: Node<MosaicTileData>; compact?: boolean; onForceSave?: () => void };
type SectionProps = { title: string; icon: typeof FileText; children: ReactNode; open?: boolean };

function NotebookSection({ title, icon: Icon, children, open = false }: SectionProps) {
  return <details className="group rounded-[12px_9px_13px_10px] border border-[#eadfd2] bg-[#fffdf9]" open={open}><summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-[#594b41]"><span className="flex items-center gap-2"><Icon size={15} className="text-[#b16f59]"/>{title}</span><ChevronDown size={15} className="transition group-open:rotate-180"/></summary><div className="border-t border-[#f0e6da] px-4 py-3 text-xs leading-5 text-[#86776b]">{children}</div></details>;
}

function EditableArea({ value, placeholder, onChange, rows = 4 }: { value?: string; placeholder: string; onChange: (value: string) => void; rows?: number }) {
  return <textarea value={value || ""} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} rows={rows} className="nodrag nopan w-full resize-y bg-transparent text-xs leading-5 text-[#67574c] outline-none placeholder:text-[#a9998b]" />;
}

export function ThinkingNotebook({ open, onClose, selectedTile, compact, onForceSave }: Props) {
  const data = selectedTile?.data;
  const [newEvidence, setNewEvidence] = useState(""); const [newQuestion, setNewQuestion] = useState(""); const [newAction, setNewAction] = useState("");
  useEffect(() => { setNewEvidence(""); setNewQuestion(""); setNewAction(""); }, [selectedTile?.id]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") { event.preventDefault(); onForceSave?.(); }
      if (event.key === "Escape" && (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)) (event.target as HTMLElement).blur();
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [onForceSave]);
  const related = useMemo(() => data?.relatedTileLinks || [], [data?.relatedTileLinks]);
  const update = (changes: Partial<MosaicTileData>) => selectedTile && data?.onUpdate?.(selectedTile.id, changes);
  const addListItem = (value: string, current: string[] | undefined, key: "evidence" | "questions", clear: () => void) => { const text = value.trim(); if (!text) return; update({ [key]: [...(current || []), text] }); clear(); };
  const actions = data?.actionItems || [];
  const updateActions = (next: MosaicActionItem[]) => update({ actionItems: next });
  return <aside className={cn("journal-spread z-30 flex h-full w-[340px] shrink-0 flex-col border-l border-[#e7dfd5] bg-[#fffaf3]", compact ? "fixed inset-y-0 right-0 shadow-[-14px_0_40px_rgba(68,48,33,.16)]" : "hidden 2xl:flex", open ? "translate-x-0" : "translate-x-full 2xl:translate-x-0")}><div className="journal-spine absolute bottom-0 left-0 top-0 w-1"/><header className="relative border-b border-[#e7dfd5] px-6 pb-5 pt-5"><span className="absolute right-7 top-0 h-5 w-16 -rotate-3 bg-[#b8a4e3]/45"/><div className="flex items-start justify-between gap-3"><div><p className="font-hand text-xs font-bold uppercase tracking-[.15em] text-[#9b7b65]">Thinking notebook</p><h2 className="mt-1 text-lg font-black text-[#463a33]">{data?.title ?? "Thinking page"}</h2></div><button onClick={onClose} className="rounded-full p-2 text-[#887b70] hover:bg-[#f1e9df]" aria-label="Close notebook"><X className="2xl:hidden" size={18}/><PanelRightClose className="hidden 2xl:block" size={18}/></button></div></header><div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{!data ? <EmptyNotebook /> : <div className="space-y-2"><div className="rounded-[14px_10px_15px_11px] border border-[#e2d3c1] bg-[#fffdf8] p-4"><p className="text-[10px] font-black uppercase tracking-[.15em] text-[#9b897c]">Selected tile</p><dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-[#67574c]"><dt>Type</dt><dd className="font-bold capitalize">{data.kind}</dd><dt>Priority</dt><dd className="font-bold">{data.priority ?? "—"}</dd><dt>Created</dt><dd className="font-bold">{data.createdAt ?? "—"}</dd><dt>Last updated</dt><dd className="font-bold">{data.lastUpdated ?? "—"}</dd></dl></div>
      <NotebookSection title="Summary" icon={FileText} open><p>{data.note || "No summary yet."}</p></NotebookSection>
      <NotebookSection title="Description" icon={StickyNote}><EditableArea value={data.description} placeholder="No description yet." onChange={(description) => update({ description, note: description })}/></NotebookSection>
      <NotebookSection title="My Notes" icon={Lightbulb}><EditableArea value={data.notes} placeholder="Write your working notes…" rows={7} onChange={(notes) => update({ notes })}/></NotebookSection>
      <NotebookSection title="Evidence" icon={Paperclip}><StripList items={data.evidence || []} onChange={(evidence) => update({ evidence })}/><AddRow value={newEvidence} setValue={setNewEvidence} placeholder="Add evidence" onAdd={() => addListItem(newEvidence, data.evidence, "evidence", () => setNewEvidence(""))}/></NotebookSection>
      <NotebookSection title="Questions" icon={Lightbulb}><StripList items={data.questions || []} onChange={(questions) => update({ questions })}/><AddRow value={newQuestion} setValue={setNewQuestion} placeholder="Add a question" onAdd={() => addListItem(newQuestion, data.questions, "questions", () => setNewQuestion(""))}/></NotebookSection>
      <NotebookSection title="AI Suggestions" icon={Sparkles}><p>{data.suggestions?.length ? data.suggestions.join(" · ") : "No suggestions yet."}</p></NotebookSection>
      <NotebookSection title="Related Tiles" icon={Link2}>{related.length ? <div className="flex flex-wrap gap-2">{related.map((tile) => <button key={tile.id} onClick={() => data.onSelect?.(tile.id)} className="rounded-[7px_5px_8px_6px] border border-[#e2d3c1] bg-[#fffaf3] px-2 py-1 text-left text-xs font-bold text-[#67574c] hover:bg-[#f3ebe1]">{tile.title}</button>)}</div> : <p>No connected tiles yet.</p>}</NotebookSection>
      <NotebookSection title="Action Items" icon={Check}>{actions.map((item) => <div key={item.id} className="flex items-center gap-2 py-1"><input type="checkbox" checked={item.completed} onChange={() => updateActions(actions.map((entry) => entry.id === item.id ? { ...entry, completed: !entry.completed } : entry))}/><input value={item.text} onChange={(event) => updateActions(actions.map((entry) => entry.id === item.id ? { ...entry, text: event.target.value } : entry))} className={cn("min-w-0 flex-1 bg-transparent outline-none", item.completed && "line-through opacity-60")}/><button onClick={() => updateActions(actions.filter((entry) => entry.id !== item.id))} aria-label="Delete action item"><Trash2 size={13}/></button></div>)}<AddRow value={newAction} setValue={setNewAction} placeholder="Add an action item" onAdd={() => { const text = newAction.trim(); if (!text) return; updateActions([...actions, { id: crypto.randomUUID(), text, completed: false }]); setNewAction(""); }}/></NotebookSection>
      <NotebookSection title="Timeline" icon={FileText}><dl className="space-y-1"><div className="flex justify-between gap-3"><dt>Created</dt><dd>{data.createdAt ?? "—"}</dd></div><div className="flex justify-between gap-3"><dt>Last Modified</dt><dd>{data.lastUpdated ?? "—"}</dd></div><div className="flex justify-between gap-3"><dt>Last AI Update</dt><dd>{data.lastAiUpdated ?? "—"}</dd></div></dl></NotebookSection>
    </div>}</div></aside>;
}

function StripList({ items, onChange }: { items: string[]; onChange: (items: string[]) => void }) { return <div className="space-y-2">{items.map((item, index) => <div key={`${item}-${index}`} className="flex items-center gap-2 rounded-[7px_5px_8px_6px] bg-[#f7d96e]/20 px-2 py-1"><input value={item} onChange={(event) => onChange(items.map((entry, itemIndex) => itemIndex === index ? event.target.value : entry))} className="min-w-0 flex-1 bg-transparent outline-none"/><button onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} aria-label="Delete item"><Trash2 size={13}/></button></div>)}</div>; }
function AddRow({ value, setValue, placeholder, onAdd }: { value: string; setValue: (value: string) => void; placeholder: string; onAdd: () => void }) { return <div className="mt-2 flex gap-2"><input value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); onAdd(); } }} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#a9998b]"/><button onClick={onAdd} className="rounded p-1 text-[#b16f59] hover:bg-[#f3ebe1]" aria-label={placeholder}><Plus size={15}/></button></div>; }
function EmptyNotebook() { return <div className="grid min-h-[360px] place-items-center rounded-[14px_10px_15px_11px] border border-dashed border-[#ddccb8] bg-[#fffaf5] p-7 text-center"><div><div className="mx-auto mb-4 h-12 w-14 rotate-[-3deg] rounded-[4px_7px_5px_6px] border border-[#e2d3c1] bg-[#fffdf8] p-2"><div className="h-px bg-[#d9c8b8]"/><div className="mt-2 h-px w-8 bg-[#d9c8b8]"/><div className="mt-2 h-px w-10 bg-[#d9c8b8]"/></div><p className="font-hand text-lg text-[#9b7b65]">Choose a thought to explore.</p></div></div>; }
