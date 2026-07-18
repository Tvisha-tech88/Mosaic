import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";
export function Button({ className, variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" }) {
  const styles = { primary: "bg-[#d96f5d] text-white shadow-[0_4px_0_#b95447] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#b95447]", ghost: "hover:bg-[#f4eee6]", outline: "border border-[#dfd4c5] bg-[#fffaf2] hover:bg-[#f8f0e5]" };
  return <button className={cn("inline-flex items-center justify-center gap-2 rounded-[15px_13px_16px_12px] px-4 py-2.5 text-sm font-bold transition", styles[variant], className)} {...props} />;
}
