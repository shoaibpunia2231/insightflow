"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  showLabel?: boolean;
}

export function Progress({ className, value, showLabel = false, ...props }: ProgressProps) {
  const percent = Math.min(Math.max(value, 0), 100);

  return (
    <div className={cn("flex flex-col gap-1.5 w-full text-left", className)} {...props}>
      <div className="relative w-full h-2 rounded-full bg-slate-800 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
        />
      </div>
      {showLabel && (
        <div className="flex justify-end text-[10px] font-bold text-slate-500 tracking-wider">
          {percent.toFixed(0)}%
        </div>
      )}
    </div>
  );
}
export default Progress;
