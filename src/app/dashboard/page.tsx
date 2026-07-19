"use client";

import Link from "next/link";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { TopNav } from "@/components/layout/top-nav";
import {
  ArrowUpRight,
  Clock3,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  mosaicStorage,
  type MosaicSummary,
} from "@/services/mosaic-storage";

function when(date: string) {
  const elapsed = Math.max(0, Date.now() - new Date(date).getTime());
  const minutes = Math.floor(elapsed / 60000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
}

export default function DashboardPage() {
  const [mosaics, setMosaics] = useState<MosaicSummary[]>([]);

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "GOOD MORNING"
      : hour < 18
      ? "GOOD AFTERNOON"
      : "GOOD EVENING";

  const userName = "TVISHA";

  useEffect(() => {
    setMosaics(mosaicStorage.list());
  }, []);

  const remove = (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;

    mosaicStorage.remove(id);
    setMosaics(mosaicStorage.list());
  };

  return (
    <div className="paper-texture flex min-h-screen">
      <AppSidebar />

      <main className="min-w-0 flex-1">
        <TopNav title="Your studio" />

        <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-11">

          {/* HERO */}

          <section className="relative mb-12 overflow-hidden rounded-[28px_24px_30px_22px] border border-[#e5d7c7] bg-[#fffaf3] p-7 md:p-10">

            <Sparkles
              className="absolute right-10 top-8 text-[#ed816f]/55"
              size={36}
            />

            <span className="absolute bottom-[-14px] right-24 h-20 w-20 rotate-12 rounded-[24px] bg-[#91c8df]/35" />

            <p className="text-xs font-black tracking-[.16em] text-[#c66b5a]">
              {greeting}, {userName}
            </p>

            <h1 className="mt-3 max-w-xl text-4xl font-black tracking-[-.045em] md:text-5xl">
              What wants to become clearer?
            </h1>

            <p className="mt-3 max-w-lg text-[#776b62]">
              A Mosaic starts with one thought. You don't need the whole picture
              yet.
            </p>

            <Link
              href="/canvas/new"
              className="mt-7 inline-flex items-center gap-2 rounded-[14px_11px_15px_12px] bg-[#ed816f] px-4 py-3 text-sm font-black text-white shadow-[0_4px_0_#c55d50]"
            >
              <Plus size={17} />
              Start a Mosaic
            </Link>
          </section>

          {/* SECTION TITLE */}

          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-black tracking-[.14em] text-[#a09083]">
                RECENTLY TOUCHED
              </p>

              <h2 className="mt-1 text-2xl font-black">
                Your Mosaics
              </h2>
            </div>
          </div>

          {/* MOSAICS */}

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {mosaics.map((mosaic, index) => (
              <div
                key={mosaic.id}
                className={`group relative min-h-[230px] overflow-hidden rounded-[20px_16px_22px_17px] border border-[#e4d7c8] bg-[#fffaf3] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#c4a98d]/20 ${
                  index % 2 ? "rotate-1" : "-rotate-1"
                }`}
              >
                <Link
                  href={`/canvas/${mosaic.id}`}
                  className="absolute inset-0"
                  aria-label={`Open ${mosaic.title}`}
                />

                <div className="absolute -right-5 -top-5 size-24 rotate-12 rounded-[25px] bg-[#ed816f] opacity-30" />

                <div className="grid size-12 place-items-center rounded-[14px_11px_15px_12px] bg-[#f7d96e] shadow-sm">
                  <Sparkles
                    size={20}
                    className="text-[#d96f5d]"
                  />
                </div>

                <div className="absolute left-5 right-5 top-24 border-t border-dashed border-[#dfd0c0]" />

                <div className="absolute bottom-5 left-5 right-5">
                  <p className="mb-2 text-xs font-black text-[#a09083]">
                    {mosaic.tileCount}{" "}
                    {mosaic.tileCount === 1 ? "tile" : "tiles"}
                  </p>

                  <h3 className="pr-8 text-lg font-black leading-6">
                    {mosaic.title}
                  </h3>

                  <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#9d8e82]">
                    <span className="flex items-center gap-1.5">
                      <Clock3 size={13} />
                      Edited {when(mosaic.updatedAt)}
                    </span>

                    <ArrowUpRight
                      size={16}
                      className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </div>
                </div>

                <button
                  onClick={() => remove(mosaic.id, mosaic.title)}
                  className="absolute right-4 top-4 z-10 rounded-full p-2 text-[#9d8e82] hover:bg-[#f3ebe1]"
                  aria-label={`Delete ${mosaic.title}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {!mosaics.length && (
            <div className="mt-3 rounded-[17px_13px_18px_14px] border border-dashed border-[#dcccb9] bg-[#fffaf3]/70 p-5 text-sm text-[#75675d]">
              Your blank thinking page is ready when you are.
            </div>
          )}

          <div className="mt-10 flex items-center gap-3 rounded-[17px_13px_18px_14px] border border-dashed border-[#dcccb9] bg-[#fffaf3]/70 p-5 text-sm text-[#75675d]">
            <Sparkles
              className="text-[#d96f5d]"
              size={18}
            />

            <span>
              <b className="text-[#51463e]">
                Every masterpiece starts with the first Tile.
              </b>{" "}
              Follow the thread that feels most alive.
            </span>
          </div>

        </div>
      </main>
    </div>
  );
}