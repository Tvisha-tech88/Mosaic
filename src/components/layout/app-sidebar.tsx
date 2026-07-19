"use client";

import { LayoutGrid, Plus } from "lucide-react";
import Link from "next/link";

export function AppSidebar() {
  return <aside className="planner-paper hidden w-[248px] shrink-0 flex-col border-r border-[#e7dfd5] p-4 lg:flex">
    <Link href="/" className="mb-9 flex items-center gap-2.5 px-2 text-xl font-black tracking-tight"><span className="mosaic-logo"><span/><span/><span/><span/></span>Mosaic</Link>
    <section className="mb-7"><p className="mb-2 px-3 text-[10px] font-black tracking-[.16em] text-[#a09083]">CREATE</p><Link href="/" className="mb-1 flex items-center gap-3 rounded-[13px_11px_14px_12px] bg-[#ed816f] px-3 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#c55d50] hover:-translate-y-0.5"><Plus size={17}/>Start a Mosaic</Link></section>
    <section><p className="mb-2 px-3 text-[10px] font-black tracking-[.16em] text-[#a09083]">YOUR STUDIO</p><Link href="/dashboard" className="mb-1 flex items-center gap-3 rounded-[13px_11px_14px_12px] px-3 py-2.5 text-sm font-bold text-[#6f6259] hover:bg-[#f2eae0]"><LayoutGrid size={17}/>Recent Mosaics</Link></section>
  </aside>;
}
