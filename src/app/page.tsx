"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, PencilLine, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const prompts = ["Should I hire my first employee?", "Should I study abroad?", "Should I build my startup?", "Should I use PostgreSQL?", "Should I pursue an MBA?"];
function Logo() { return <span className="mosaic-logo logo-wiggle" aria-hidden="true"><span/><span/><span/><span/></span>; }

export default function LandingPage() {
  const [prompt, setPrompt] = useState(0);
  const [question, setQuestion] = useState(prompts[1]);
  const router = useRouter();
  useEffect(() => {
    const templatePrompt = new URLSearchParams(window.location.search).get("prompt");
    if (templatePrompt) setQuestion(templatePrompt);
  }, []);
  useEffect(() => { const timer = setInterval(() => setPrompt((index) => (index + 1) % prompts.length), 3100); return () => clearInterval(timer); }, []);
  const buildMosaic = () => router.push(`/canvas/new?question=${encodeURIComponent(question.trim() || prompts[prompt])}`);

  return <main className="paper-texture min-h-screen overflow-hidden px-3 py-3 md:px-7 md:py-6">
    <nav className="relative z-20 mx-auto flex max-w-[1450px] items-center justify-between px-3 py-3 md:px-6"><Link href="/" className="flex items-center gap-2.5 text-xl font-black tracking-tight"><Logo/> Mosaic</Link><div className="flex items-center gap-4"><span className="hidden font-hand text-lg text-[#98745f] md:block">your thinking journal</span><Link href="/dashboard" className="rounded-full border border-[#dfd1c0] bg-[#fff8ed] px-3 py-2 text-xs font-black text-[#655d57] hover:bg-[#f5eadb]">Open your shelf</Link></div></nav>
    <section className="journal-spread relative mx-auto grid min-h-[calc(100vh-105px)] max-w-[1400px] overflow-hidden rounded-[26px] border border-[#e2d5c5] bg-[#fdf8ef] shadow-[0_18px_60px_rgba(93,63,36,.14)] lg:grid-cols-[.91fr_1.09fr]">
      <div className="journal-spine pointer-events-none absolute bottom-0 left-1/2 top-0 z-10 hidden w-7 -translate-x-1/2 lg:block"/>
      <div className="relative border-b border-[#e5dacd] px-7 py-10 lg:border-b-0 lg:border-r lg:px-12 lg:py-14"><div className="absolute left-7 top-7 h-8 w-24 rotate-[-4deg] bg-[#d1b5d4]/45"/><div className="relative flex h-full flex-col"><div className="flex items-center justify-between"><p className="font-hand text-xl text-[#8d6d5a]">Sunday, July 18</p><span className="stamp-mark">M</span></div><div className="relative mt-14 max-w-md"><span className="absolute -left-3 -top-9 font-hand text-2xl text-[#b65f4d]">keep close</span><div className="polaroid-card -rotate-2"><div className="h-44 rounded-sm bg-[linear-gradient(140deg,#92b8c8,#d7e5db_58%,#e8bb88)] p-5"><span className="inline-block rounded-full bg-[#fff8ed]/80 px-3 py-1 text-xs font-black text-[#5c564d]">A small reminder</span><div className="mt-12 font-display text-3xl italic text-[#fffaf3]">You don&apos;t need the whole picture yet.</div></div><p className="pt-3 text-center font-hand text-lg text-[#74645a]">a page from your last Mosaic</p></div><span className="clip-visual absolute -right-5 -top-5"/></div><div className="mt-auto max-w-sm border-t border-dashed border-[#d9cab9] pt-6"><p className="text-[10px] font-black tracking-[.17em] text-[#a18875]">ON YOUR DESK</p><div className="mt-3 flex flex-wrap gap-2"><Link href="/canvas/new" className="mini-paper -rotate-2">Team home</Link><Link href="/canvas/new" className="mini-paper rotate-1">Next chapter</Link><Link href="/dashboard" className="mini-paper -rotate-1">3 saved pages</Link></div></div></div></div>
      <div className="relative px-7 py-10 lg:px-14 lg:py-14"><div className="absolute right-9 top-8 h-9 w-28 rotate-[7deg] tape-yellow opacity-80"/><div className="relative max-w-xl"><div className="flex items-center gap-2 text-xs font-black tracking-[.16em] text-[#b06453]"><BookOpen size={15}/> TODAY&apos;S THINKING PAGE</div><p className="mt-10 font-hand text-2xl text-[#8b6c59]">What&apos;s been on your mind lately?</p><h1 className="font-display mt-2 max-w-lg text-4xl font-bold leading-[1.03] tracking-[-.04em] text-[#342e2b] md:text-6xl">Let&apos;s follow the little threads until they become a picture.</h1><div className="relative mt-12 max-w-xl"><span className="absolute -left-3 -top-3 h-8 w-20 rotate-[-8deg] tape-lavender"/><div className="journal-entry p-5 shadow-[0_10px_24px_rgba(103,74,49,.1)]"><div className="mb-3 flex items-center gap-2 text-[10px] font-black tracking-[.15em] text-[#a68470]"><PencilLine size={14}/> WRITE A THOUGHT</div><textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); buildMosaic(); } }} aria-label="What is on your mind?" className="min-h-12 w-full resize-none border-b border-[#d9cabb] bg-transparent pb-3 font-hand text-2xl text-[#4d4138] outline-none placeholder:text-[#a89485]" placeholder={prompts[prompt]}/><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs leading-5 text-[#88786d]">A few imperfect words are all it takes to begin.</p><Button onClick={buildMosaic}>Build My Mosaic <ArrowRight size={16}/></Button></div></div></div><div className="mt-12 flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-[#f0d06d] text-[#55452f]"><Sparkles size={16}/></span><p className="max-w-xs text-sm leading-5 text-[#776961]">Each thought arrives as a Tile you can move, keep, question, or connect.</p></div></div></div>
    </section>
  </main>;
}
