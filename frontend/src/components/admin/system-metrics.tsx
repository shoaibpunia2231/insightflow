"use client";

import React, { useState, useEffect } from "react";
import { Cpu, Database, Server, RefreshCw } from "lucide-react";
import { Progress } from "../ui/progress";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

interface Metric {
  label: string;
  value: number;
  thresholds: [number, number]; // warning, critical
}

export function SystemMetrics() {
  const [metrics, setMetrics] = useState({
    cpu: 34,
    memory: 58,
    disk: 72,
    queue: 3,
    activeConn: 142,
    uptime: "7d 4h 12m",
  });
  
  const [refreshing, setRefreshing] = useState(false);

  const simulateMetricsUpdate = () => {
    setRefreshing(true);
    setTimeout(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 40) + 15,
        memory: Math.floor(Math.random() * 20) + 50,
        disk: 72, // disk stays steady
        queue: Math.floor(Math.random() * 5),
        activeConn: Math.floor(Math.random() * 40) + 120,
        uptime: "7d 4h 13m",
      });
      setRefreshing(false);
    }, 800);
  };

  useEffect(() => {
    const interval = setInterval(simulateMetricsUpdate, 5000);
    return () => clearInterval(interval);
  }, []);

  const getStatusVariant = (val: number, warn: number, crit: number) => {
    if (val >= crit) return "error";
    if (val >= warn) return "warning";
    return "success";
  };

  return (
    <div className="flex flex-col gap-6 w-full text-left">
      <div className="flex justify-between items-center select-none">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Resource Diagnostics & Health
        </span>
        <button
          onClick={simulateMetricsUpdate}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Force Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* CPU */}
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <span className="font-semibold text-sm text-slate-200">CPU Allocation</span>
            </div>
            <Badge variant={getStatusVariant(metrics.cpu, 75, 90)} size="sm">
              {metrics.cpu < 75 ? "Optimal" : metrics.cpu < 90 ? "High Load" : "Warning"}
            </Badge>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs text-slate-400 font-bold">
              <span>Usage Core</span>
              <span>{metrics.cpu}%</span>
            </div>
            <Progress value={metrics.cpu} />
          </div>
        </Card>

        {/* Memory */}
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-indigo-400" />
              <span className="font-semibold text-sm text-slate-200">System Memory</span>
            </div>
            <Badge variant={getStatusVariant(metrics.memory, 80, 95)} size="sm">
              {metrics.memory < 80 ? "Optimal" : metrics.memory < 95 ? "Degraded" : "Critical"}
            </Badge>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs text-slate-400 font-bold">
              <span>RAM Consumption</span>
              <span>{metrics.memory}%</span>
            </div>
            <Progress value={metrics.memory} />
          </div>
        </Card>

        {/* Disk */}
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              <span className="font-semibold text-sm text-slate-200">Block Storage</span>
            </div>
            <Badge variant={getStatusVariant(metrics.disk, 85, 95)} size="sm">
              Optimal
            </Badge>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs text-slate-400 font-bold">
              <span>Volume Utilization</span>
              <span>{metrics.disk}%</span>
            </div>
            <Progress value={metrics.disk} />
          </div>
        </Card>
      </div>

      {/* Network details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-5 flex justify-between items-center bg-slate-900/40">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Celery Workers Queue
            </span>
            <span className="text-xl font-bold text-slate-200">{metrics.queue} pending</span>
          </div>
          <Badge variant={metrics.queue > 10 ? "warning" : "success"} size="sm">
            Active
          </Badge>
        </Card>

        <Card className="p-5 flex justify-between items-center bg-slate-900/40">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Connections Socket
            </span>
            <span className="text-xl font-bold text-slate-200">{metrics.activeConn} sessions</span>
          </div>
          <Badge variant="success" size="sm">
            Healthy
          </Badge>
        </Card>

        <Card className="p-5 flex justify-between items-center bg-slate-900/40">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              System Uptime
            </span>
            <span className="text-xl font-bold text-slate-200">{metrics.uptime}</span>
          </div>
          <Badge variant="success" size="sm">
            Active
          </Badge>
        </Card>
      </div>
    </div>
  );
}
export default SystemMetrics;
