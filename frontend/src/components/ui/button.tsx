"use client";

import React, { forwardRef } from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", isLoading, leftIcon, rightIcon, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "inline-flex items-center justify-center font-medium rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
          // Variants
          variant === "default" && "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/25 border border-white/10",
          variant === "secondary" && "bg-slate-800 hover:bg-slate-700 text-slate-100 border border-white/10 shadow-sm",
          variant === "outline" && "bg-transparent border border-white/10 hover:bg-white/5 text-slate-200",
          variant === "ghost" && "bg-transparent hover:bg-white/5 text-slate-300",
          variant === "destructive" && "bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/20 border border-white/10",
          // Sizes
          size === "sm" && "h-9 px-3 text-xs gap-1.5",
          size === "md" && "h-11 px-5 text-sm gap-2",
          size === "lg" && "h-13 px-7 text-base gap-2.5",
          size === "icon" && "h-10 w-10 p-0",
          className
        )}
        disabled={isLoading || props.disabled}
        {...(props as any)}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
        {size !== "icon" && children}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export default Button;
