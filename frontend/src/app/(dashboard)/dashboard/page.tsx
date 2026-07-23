"use client";

import React from "react";
import Link from "next/link";
import { FileText, Database, MessageSquare, Zap, Upload, Sparkles, TrendingUp } from "lucide-react";
import { useSession } from "next-auth/react";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AreaChart } from "@/components/charts/area-chart";

import { apiClient } from "@/lib/api";
import { formatFileSize } from "@/lib/utils";

export default function DashboardHomePage() {
  const { data: session } = useSession();
  const [stats, setStats] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchStats() {
      try {
        const data = await apiClient.get<any>("/analytics/summary");
        setStats(data);
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, []);
  
  const user = session?.user;
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const totalFiles = stats ? `${stats.total_files} docs` : "0 docs";
  const analysesRun = stats ? `${stats.total_analyses} runs` : "0 runs";
  const aiQueries = stats ? `${stats.ai_queries} answers` : "0 answers";
  const storageUsed = stats ? formatFileSize(stats.storage_used) : "0 B";

  return (
    <div className="flex flex-col gap-8 w-full text-center">
      {/* Header Banner */}
      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-center gap-4 select-none w-full">
        <div className="flex flex-col gap-1 items-center text-center">
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
            Welcome back, {user?.name || "Faisal"}
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{today}</p>
        </div>
        
        <div className="flex justify-center gap-3 sm:absolute sm:right-0">
          <Link href="/dashboard/upload">
            <Button size="sm" variant="secondary" leftIcon={<Upload className="w-4 h-4" />}>
              Upload Document
            </Button>
          </Link>
          <Link href="/dashboard/ai-chat">
            <Button size="sm" leftIcon={<Sparkles className="w-4 h-4" />}>
              Consult AI
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Files" value={totalFiles} change={0} icon={FileText} />
        <StatCard title="Analyses Run" value={analysesRun} change={0} icon={TrendingUp} />
        <StatCard title="AI Queries" value={aiQueries} change={0} icon={MessageSquare} />
        <StatCard title="Storage Used" value={storageUsed} change={0} icon={Database} />
      </div>

      {/* Data Visualization & Activity feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Card */}
        <Card className="p-6 lg:col-span-2 flex flex-col gap-4 text-center">
          <div className="flex justify-center items-center select-none w-full">
            <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest text-center">
              Workspace Resource Utilization
            </h4>
          </div>
          <div className="flex-1 min-h-[300px]">
            <AreaChart data={stats?.usage_history || []} xKey="month" yKeys={["files", "queries"]} />
          </div>
        </Card>

        {/* Activity feed */}
        <Card className="p-6">
          <ActivityFeed />
        </Card>
      </div>

      {/* Quick Tips */}
      <Card className="p-6 bg-indigo-600/10 border-indigo-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0 mt-0.5">
            <Zap className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="flex flex-col gap-1 text-left">
            <h5 className="font-bold text-sm text-slate-200">Unlock deeper analysis with CSV uploads</h5>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              When you upload structured CSV files, InsightFlow automatically detects patterns, outlines trend-lines, and tags IQR outlier anomalies.
            </p>
          </div>
        </div>
        <Link href="/dashboard/upload" className="shrink-0 w-full sm:w-auto">
          <Button size="sm" className="w-full sm:w-auto">Analyze CSV</Button>
        </Link>
      </Card>
    </div>
  );
}
