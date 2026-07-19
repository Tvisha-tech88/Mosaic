"use client";

import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertTriangle,
  BadgeDollarSign,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Eye,
  Lightbulb,
  Search,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import {
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
  useState,
} from "react";

import { cn } from "@/lib/utils";

export const tileKinds = [
  "decision",
  "idea",
  "evidence",
  "question",
  "risk",
  "opportunity",
  "cost",
  "assumption",
  "unknown",
  "recommendation",
] as const;

export type TileKind = (typeof tileKinds)[number];

type Attachment = "clip" | "tape" | "pin" | "binder" | "fold" | "stamp";

type TileMeta = {
  label: string;
  icon: LucideIcon;
  attachment: Attachment;
};

const tileMeta: Record<TileKind, TileMeta> = {
  decision: { label: "Decision", icon: Target, attachment: "pin" },
  idea: { label: "Idea", icon: Lightbulb, attachment: "tape" },
  evidence: { label: "Evidence", icon: Eye, attachment: "clip" },
  question: { label: "Question", icon: CircleHelp, attachment: "binder" },
  risk: { label: "Risk", icon: AlertTriangle, attachment: "tape" },
  opportunity: { label: "Opportunity", icon: Sparkles, attachment: "clip" },
  cost: { label: "Cost", icon: BadgeDollarSign, attachment: "fold" },
  assumption: { label: "Assumption", icon: Search, attachment: "tape" },
  unknown: { label: "Unknown", icon: CircleHelp, attachment: "fold" },
  recommendation: { label: "Recommendation", icon: ClipboardCheck, attachment: "stamp" },
};

const tileSurface = cva(
  "tile-system relative isolate min-w-48 max-w-sm border px-5 pb-5 pt-6 text-left text-[#382f2a] shadow-[3px_5px_0_rgba(73,52,35,0.11),0_15px_26px_rgba(73,52,35,0.09)] transition-[transform,box-shadow,filter] duration-200 ease-out hover:-translate-y-1.5 hover:shadow-[5px_8px_0_rgba(73,52,35,0.1),0_20px_30px_rgba(73,52,35,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87a55]/50 data-[selected=true]:border-[#a97958] data-[selected=true]:shadow-[0_0_0_3px_rgba(211,176,125,0.32),4px_7px_0_rgba(73,52,35,0.11),0_18px_28px_rgba(73,52,35,0.12)] data-[dragging=true]:scale-[1.025] data-[dragging=true]:rotate-1 data-[dragging=true]:cursor-grabbing data-[dragging=true]:shadow-[9px_15px_0_rgba(73,52,35,0.11),0_28px_36px_rgba(73,52,35,0.18)]",
  {
    variants: {
      kind: {
        decision: "rotate-[-1.2deg] rounded-[6px_11px_7px_9px] border-[#d87a66] bg-[#fff6e8] bg-[radial-gradient(rgba(128,82,54,.11)_0.65px,transparent_.75px),linear-gradient(130deg,rgba(255,255,255,.9),rgba(250,228,194,.78))] bg-[size:12px_12px,100%_100%]",
        idea: "rotate-[1.4deg] rounded-[2px_7px_3px_5px] border-[#ddc154] bg-[#f9df75] bg-[radial-gradient(rgba(117,91,23,.12)_0.65px,transparent_.78px),linear-gradient(120deg,rgba(255,246,177,.76),transparent_55%)] bg-[size:10px_10px,100%_100%]",
        evidence: "rotate-[-2deg] rounded-[2px] border-[#ded4c6] bg-[#fffdf8] pb-16 before:absolute before:inset-2 before:bottom-11 before:-z-10 before:border before:border-[#ece1d2] before:bg-[linear-gradient(135deg,#b9d7de,#eff0db)] before:content-[''] after:absolute after:bottom-5 after:left-0 after:w-full after:text-center after:text-[10px] after:font-bold after:tracking-[.2em] after:text-[#756a60] after:content-['FIELD_EVIDENCE']",
        question: "rotate-[.7deg] rounded-[11px_5px_12px_7px] border-[#dfc7b4] bg-[#fffdfa] bg-[linear-gradient(90deg,transparent_0,transparent_26px,rgba(220,110,104,.28)_27px,transparent_28px),repeating-linear-gradient(transparent_0,transparent_28px,#e7ddcf_29px,#e7ddcf_30px)] bg-[size:100%_100%,100%_30px]",
        risk: "tile-torn rotate-[-1.5deg] rounded-[7px_13px_5px_11px] border-[#b6a1ce] bg-[#d8c7eb] bg-[radial-gradient(rgba(82,58,110,.1)_0.7px,transparent_.8px),linear-gradient(130deg,rgba(255,255,255,.33),transparent_48%)] bg-[size:11px_11px,100%_100%]",
        opportunity: "rotate-[1deg] rounded-[4px_9px_3px_7px] border-[#80bda3]/75 bg-[#bce4c4]/75 bg-[linear-gradient(125deg,rgba(255,255,255,.64),transparent_45%),repeating-linear-gradient(45deg,rgba(45,118,84,.045)_0,rgba(45,118,84,.045)_1px,transparent_1px,transparent_8px)] backdrop-blur-[1px]",
        cost: "tile-receipt rotate-[-.8deg] rounded-[3px] border-[#d8c8b6] bg-[#fffaf1] bg-[repeating-linear-gradient(transparent_0,transparent_23px,#e8dfd3_24px,#e8dfd3_25px)] bg-[size:100%_25px] font-mono",
        assumption: "rotate-[1.7deg] rounded-[5px_12px_4px_10px] border-[#d9ccb8]/80 bg-[#f9f0dc]/75 bg-[linear-gradient(125deg,rgba(255,255,255,.72),rgba(230,209,171,.2)),radial-gradient(rgba(103,84,56,.08)_0.55px,transparent_.7px)] bg-[size:100%_100%,13px_13px] backdrop-blur-[2px]",
        unknown: "tile-folded rotate-[-1.3deg] rounded-[3px_8px_5px_6px] border-[#9dbbc7] bg-[#e4f1f1] bg-[radial-gradient(rgba(54,102,110,.1)_0.7px,transparent_.8px),linear-gradient(135deg,rgba(255,255,255,.6),transparent_55%)] bg-[size:12px_12px,100%_100%]",
        recommendation: "rotate-[.8deg] rounded-[8px_13px_8px_11px] border-[#d6ba7a] bg-[#fff8e5] bg-[radial-gradient(rgba(134,100,37,.1)_0.65px,transparent_.78px),linear-gradient(135deg,rgba(255,255,255,.75),transparent_55%)] bg-[size:12px_12px,100%_100%]",
      },
    },
    defaultVariants: { kind: "idea" },
  },
);

export type TileProps = Omit<HTMLAttributes<HTMLElement>, "onSelect" | "title"> &
  VariantProps<typeof tileSurface> & {
    kind: TileKind;
    selected?: boolean;
    draggable?: boolean;
    /** Renders the resting drag treatment for component previews. */
    dragging?: boolean;
    onSelect?: (kind: TileKind) => void;
    children: ReactNode;
  };

/** Shared paper surface. Compose it with TileHeader, TileBody, and TileFooter. */
export function Tile({
  kind,
    selected = false,
    draggable = false,
    dragging: previewDragging = false,
  onSelect,
  className,
  children,
  onDragStart,
  onDragEnd,
  onClick,
  ...props
}: TileProps) {
  const [dragging, setDragging] = useState(false);

  function handleDragStart(event: DragEvent<HTMLElement>) {
    setDragging(true);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", kind);
    onDragStart?.(event);
  }

  function handleDragEnd(event: DragEvent<HTMLElement>) {
    setDragging(false);
    onDragEnd?.(event);
  }

  return (
    <article
      {...props}
      className={cn(tileSurface({ kind }), className)}
      data-dragging={dragging || previewDragging}
      data-selected={selected}
      draggable={draggable}
      onClick={(event) => {
        onSelect?.(kind);
        onClick?.(event);
      }}
      onDragEnd={handleDragEnd}
      onDragStart={handleDragStart}
    >
      <TileAttachment type={tileMeta[kind].attachment} />
      {children}
    </article>
  );
}

export function TileHeader({ kind, className }: { kind: TileKind; className?: string }) {
  const { icon: Icon, label } = tileMeta[kind];
  return (
    <header className={cn("flex items-center justify-between gap-3", className)}>
      <span className="grid size-7 place-items-center rounded-full border border-current/10 bg-white/35 text-current/80">
        <Icon aria-hidden="true" size={15} strokeWidth={2.2} />
      </span>
      <span className="text-[10px] font-extrabold uppercase tracking-[.16em] opacity-65">{label}</span>
    </header>
  );
}

export function TileBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mt-5", className)}>{children}</div>;
}

export function TileTitle({ className, children }: { className?: string; children: ReactNode }) {
  return <h3 className={cn("text-[15px] font-extrabold leading-5 tracking-[-0.01em]", className)}>{children}</h3>;
}

export function TileNote({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("mt-1.5 text-xs leading-5 opacity-75", className)}>{children}</p>;
}

export function TileFooter({ className, children }: { className?: string; children: ReactNode }) {
  return <footer className={cn("mt-5 flex items-center justify-between gap-3 border-t border-current/10 pt-3 text-[10px] font-bold uppercase tracking-[.12em] opacity-65", className)}>{children}</footer>;
}

function TileAttachment({ type }: { type: Attachment }) {
  if (type === "tape") return <span aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-3 rounded-[2px] border-x border-white/20 bg-[#f7df83]/70 shadow-sm" />;
  if (type === "pin") return <span aria-hidden="true" className="absolute -top-3 left-1/2 size-4 -translate-x-1/2 rounded-full border-2 border-[#fff9ec] bg-[#cb735f] shadow-[0_2px_3px_rgba(63,41,30,.3)]" />;
  if (type === "clip") return <span aria-hidden="true" className="absolute -top-4 right-5 h-12 w-4 rounded-b-full border-[3px] border-[#83776e]/65 border-t-0 before:absolute before:left-1/2 before:top-1 before:h-8 before:w-1.5 before:-translate-x-1/2 before:rounded-b-full before:border-2 before:border-[#83776e]/65 before:border-t-0" />;
  if (type === "binder") return <span aria-hidden="true" className="absolute -top-2 left-6 h-5 w-9 rounded-b-md border-x-4 border-b-4 border-[#675a52] bg-[#8c7a6e] shadow-sm" />;
  if (type === "fold") return <span aria-hidden="true" className="absolute right-0 top-0 size-7 border-b border-l border-[#b79f88]/40 bg-[linear-gradient(135deg,transparent_49%,rgba(158,130,105,.26)_50%,rgba(255,255,255,.7)_51%)]" />;
  return <span aria-hidden="true" className="absolute -right-2 -top-3 grid size-10 -rotate-12 place-items-center rounded-full border-2 border-dashed border-[#b89043] bg-[#fff6d2]/80 text-[9px] font-black tracking-[.08em] text-[#a47b2f]">TOP</span>;
}

export const TileChevron = ChevronRight;
