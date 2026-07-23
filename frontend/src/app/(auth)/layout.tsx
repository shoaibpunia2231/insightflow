"use client";

import React from "react";
import Link from "next/link";
import { TrendingUp } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center animated-gradient relative py-12 px-6">
      {/* Background glow filters */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] aspect-square bg-indigo-500/10 blur-[80px] pointer-events-none select-none" />

      <div className="flex flex-col items-center gap-6 max-w-md w-full relative z-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-slate-100 tracking-tight select-none">
            InsightFlow<span className="text-indigo-500">.</span>
          </span>
        </Link>
        
        {children}
      </div>
    </div>
  );
}
