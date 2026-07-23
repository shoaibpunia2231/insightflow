"use client";

import React, { forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, children, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2 w-full text-left">
        {label && (
          <label className="text-xs font-semibold text-slate-300 select-none">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <select
            ref={ref}
            className={cn(
              "w-full h-11 px-4 pr-10 rounded-xl bg-slate-900/60 hover:bg-slate-900/80 border text-slate-200 text-sm placeholder:text-slate-500 transition-all focus:outline-none focus:bg-slate-950 focus:border-indigo-500/80 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-50 disabled:pointer-events-none appearance-none cursor-pointer",
              error ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/10" : "border-slate-800",
              className
            )}
            {...props}
          >
            {children}
          </select>
          <div className="absolute right-4 text-slate-500 shrink-0 select-none pointer-events-none">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error && (
          <p className="text-xs font-medium text-rose-400 select-none">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
export default Select;
