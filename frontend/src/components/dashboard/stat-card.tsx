"use client";

import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card } from "../ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  change?: number; // percentage
  icon: React.ComponentType<{ className?: string }>;
}

export function StatCard({ title, value, change, icon: Icon }: StatCardProps) {
  const isPositive = change !== undefined ? change >= 0 : true;

  return (
    <Card className="p-6 flex flex-col items-center justify-center gap-4 text-center">
      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shrink-0 select-none">
        <Icon className="w-6 h-6 text-indigo-400" />
      </div>

      <div className="flex flex-col items-center gap-2 w-full">
        <span className="text-xs text-slate-500 font-bold uppercase tracking-wider select-none text-center">
          {title}
        </span>
        <span className="text-2xl font-bold text-slate-100 tracking-tight text-center">
          {value}
        </span>
        {change !== undefined && (
          <div className="flex items-center justify-center gap-1 mt-1 select-none w-full">
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            )}
            <span className={cn("text-xs font-semibold", isPositive ? "text-emerald-400" : "text-rose-400")}>
              {isPositive ? "+" : ""}
              {change.toFixed(1)}%
            </span>
            <span className="text-[10px] text-slate-500 font-medium">vs last month</span>
          </div>
        )}
      </div>
    </Card>
  );
}
export default StatCard;
