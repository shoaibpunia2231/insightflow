"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "outlined";
  hoverEffect?: boolean;
}

export function Card({ className, variant = "default", hoverEffect = true, ...props }: CardProps) {
  return (
    <motion.div
      whileHover={hoverEffect ? { y: -2, boxShadow: "0 12px 30px -10px rgba(99, 102, 241, 0.12)" } : undefined}
      transition={{ duration: 0.2 }}
      className={cn(
        "rounded-2xl border backdrop-blur-xl transition-all overflow-hidden",
        variant === "default" && "bg-slate-950/40 border-white/5 shadow-lg",
        variant === "elevated" && "bg-slate-900/60 border-white/10 shadow-2xl shadow-indigo-500/5",
        variant === "outlined" && "bg-transparent border-white/10",
        className
      )}
      {...(props as any)}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 flex flex-col gap-1.5", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("font-semibold text-lg text-slate-100 tracking-tight", className)} {...props} />;
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs text-slate-400 font-normal leading-relaxed", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-6 pb-6 pt-0 text-sm text-slate-300", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pt-0 border-t border-slate-800/50 flex items-center justify-between gap-4", className)} {...props} />;
}
