"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", label, helperText, error, leadingIcon, trailingIcon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2 w-full text-left">
        {label && (
          <label className="text-xs font-semibold text-slate-300 select-none">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leadingIcon && (
            <div className="absolute left-4 text-slate-500 shrink-0 select-none pointer-events-none">
              {leadingIcon}
            </div>
          )}
          <input
            ref={ref}
            type={type}
            style={{
              paddingLeft: leadingIcon ? "2.5rem" : undefined,
              paddingRight: trailingIcon ? "2.5rem" : undefined,
              ...props.style,
            }}
            className={cn(
              "w-full h-11 px-4 rounded-xl bg-slate-950/50 hover:bg-slate-900/80 border text-slate-200 text-sm placeholder:text-slate-500 transition-all focus:outline-none focus:bg-slate-950 focus:border-indigo-500/80 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-50 disabled:pointer-events-none shadow-inner shadow-black/20",
              error ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/10" : "border-white/10",
              className
            )}
            {...props}
          />
          {trailingIcon && (
            <div className="absolute right-4 text-slate-500 shrink-0 select-none">
              {trailingIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="text-xs font-medium text-rose-400 select-none">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p className="text-xs text-slate-500 select-none">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
