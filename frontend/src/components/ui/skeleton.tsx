import React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circle" | "rectangle" | "card";
}

export function Skeleton({ className, variant = "rectangle", ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "bg-slate-800/40 relative overflow-hidden animate-pulse rounded-md",
        // Shimmer gradient overlay
        "after:absolute after:inset-0 after:-translate-x-full after:animate-[shimmer_2s_infinite] after:bg-gradient-to-r after:from-transparent after:via-slate-700/10 after:to-transparent",
        variant === "text" && "h-4 w-full rounded",
        variant === "circle" && "rounded-full aspect-square",
        variant === "card" && "h-[200px] w-full rounded-2xl border border-slate-800/50 p-6",
        className
      )}
      {...props}
    />
  );
}
export default Skeleton;
