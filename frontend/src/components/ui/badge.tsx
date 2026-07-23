import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "info";
  size?: "sm" | "md";
}

export function Badge({ className, variant = "default", size = "sm", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center font-semibold rounded-full select-none tracking-wide",
        // Variants
        variant === "default" && "bg-indigo-950/60 text-indigo-300 border border-indigo-500/20",
        variant === "success" && "bg-emerald-950/60 text-emerald-300 border border-emerald-500/20",
        variant === "warning" && "bg-amber-950/60 text-amber-300 border border-amber-500/20",
        variant === "error" && "bg-rose-950/60 text-rose-300 border border-rose-500/20",
        variant === "info" && "bg-blue-950/60 text-blue-300 border border-blue-500/20",
        // Sizes
        size === "sm" && "px-2 py-0.5 text-[10px]",
        size === "md" && "px-2.5 py-1 text-xs",
        className
      )}
      {...props}
    />
  );
}
