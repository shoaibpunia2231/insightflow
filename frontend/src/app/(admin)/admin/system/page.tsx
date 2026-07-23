"use client";

import React from "react";
import { Activity } from "lucide-react";
import { SystemMetrics } from "@/components/admin/system-metrics";

export default function AdminSystemPage() {
  return (
    <div className="flex flex-col gap-8 w-full text-left">
      {/* Header */}
      <div className="flex flex-col gap-1 select-none">
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
          System Allocation Diagnostics <Activity className="w-5 h-5 text-indigo-400" />
        </h2>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
          Real-time processor core loads and memory metrics
        </p>
      </div>

      <SystemMetrics />
    </div>
  );
}
