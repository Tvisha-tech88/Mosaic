import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";
export function Button({ className, variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" }) {
  const styles = { primary: "bg-[#d97b63] text-white shadow-[0_4px_0_#b95d4b,0_8px_16px_rgba(122,78,53,.12)] hover:-translate-y-0.5 hover:rotate-[-.35deg] hover:shadow-[0_6px_0_#b95d4b,0_11px_18px_rgba(122,78,53,.15)] active:translate-y-[3px] active:shadow-[0_1px_0_#b95d4b]", ghost: "hover:bg-[#fff4df]", outline: "border border-[#e3d5bf] bg-[#fffdf8] shadow-[0_2px_0_rgba(112,69,41,.08)] hover:bg-[#fff6e4]" };
  return <button className={cn("inline-flex items-center justify-center gap-2 rounded-[7px_10px_6px_8px] px-4 py-2.5 text-sm font-bold transition", styles[variant], className)} {...props} />;
}
