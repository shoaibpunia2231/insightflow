"use client";

import React, { useState } from "react";
import { Shield, Key, Eye, HelpCircle, Lock, Server } from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { DataTable, Column } from "../ui/data-table";
import { useToast } from "../ui/toast";
import { Button } from "../ui/button";

interface SecurityEvent {
  event: string;
  ip: string;
  user: string;
  time: string;
  status: "success" | "denied";
}

const mockSecurityEvents: SecurityEvent[] = [
  { event: "OAuth Access token generated", ip: "192.168.1.50", user: "faisal@insightflow.ai", time: "2026-07-18T00:10:00Z", status: "success" },
  { event: "MFA challenge requested", ip: "192.168.1.50", user: "faisal@insightflow.ai", time: "2026-07-18T00:09:45Z", status: "success" },
  { event: "Dashboard access requested", ip: "203.0.113.12", user: "unknown", time: "2026-07-17T23:55:00Z", status: "denied" },
  { event: "Admin User Impersonation started", ip: "192.168.1.50", user: "faisal@insightflow.ai (as user 4)", time: "2026-07-17T20:15:00Z", status: "success" },
  { event: "API key created", ip: "198.51.100.2", user: "sarah.c@sky.net", time: "2026-07-17T18:30:00Z", status: "success" },
];

export function SecuritySettings() {
  const toast = useToast();
  const [mfaEnforced, setMfaEnforced] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState(30); // minutes

  const saveSettings = () => {
    toast.success(`AUDIT LOG TRIGGERED: Security parameters updated. MFA Enforced: ${mfaEnforced}, Timeout: ${sessionTimeout}m.`);
  };

  const columns: Column<SecurityEvent>[] = [
    {
      header: "Security Action",
      accessorKey: "event",
      cell: (row) => <span className="font-semibold text-slate-200">{row.event}</span>,
      sortable: true,
    },
    {
      header: "User ID / Email",
      accessorKey: "user",
      cell: (row) => <span className="text-slate-400 font-medium">{row.user}</span>,
      sortable: true,
    },
    {
      header: "Client IP",
      accessorKey: "ip",
      cell: (row) => <span className="font-mono text-xs text-slate-500">{row.ip}</span>,
      sortable: true,
    },
    {
      header: "Log Date",
      accessorKey: "time",
      cell: (row) => <span className="text-xs text-slate-500 font-bold">{new Date(row.time).toLocaleString()}</span>,
      sortable: true,
    },
    {
      header: "Result",
      accessorKey: "status",
      cell: (row) => (
        <Badge variant={row.status === "success" ? "success" : "error"} size="sm">
          {row.status}
        </Badge>
      ),
      sortable: true,
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full text-left">
      <div className="flex justify-between items-center select-none">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Platform Security Configuration
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Toggle security factors */}
        <Card className="p-6 flex flex-col gap-4 justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-400" />
              <h4 className="font-bold text-sm text-slate-200 uppercase tracking-wider">
                Multi-Factor Authentication (MFA)
              </h4>
            </div>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Force multi-factor verification for all registered administrative accounts and billing accounts. This requires a TOTP code during session login.
            </p>
          </div>
          <div className="flex items-center justify-between mt-4">
            <span className="text-xs font-bold text-slate-300">Enforce global MFA</span>
            <input
              type="checkbox"
              checked={mfaEnforced}
              onChange={(e) => setMfaEnforced(e.target.checked)}
              className="w-5 h-5 text-indigo-600 border-slate-700 bg-slate-900 focus:ring-indigo-500/20 rounded cursor-pointer"
            />
          </div>
        </Card>

        {/* Timeout sliders */}
        <Card className="p-6 flex flex-col gap-4 justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-indigo-400" />
              <h4 className="font-bold text-sm text-slate-200 uppercase tracking-wider">
                Inactivity Session Timeout
              </h4>
            </div>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Choose the maximum period in minutes that an administrative user session can remain idle before logging out automatically.
            </p>
          </div>
          <div className="flex flex-col gap-2 mt-4">
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>Maximum Idle Duration</span>
              <span className="text-indigo-400 font-semibold">{sessionTimeout} minutes</span>
            </div>
            <input
              type="range"
              min={5}
              max={120}
              step={5}
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(parseInt(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-800 rounded-lg cursor-pointer h-1.5"
            />
          </div>
        </Card>
      </div>

      <div className="flex justify-end select-none">
        <Button onClick={saveSettings} size="sm">
          Save Configurations
        </Button>
      </div>

      {/* Security logs table */}
      <div className="flex flex-col gap-3 mt-2">
        <div className="flex items-center gap-2">
          <Key className="w-5 h-5 text-indigo-400" />
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-wider">
            Recent System Security Events & Audit Logs
          </h4>
        </div>
        <DataTable columns={columns} data={mockSecurityEvents} />
      </div>
    </div>
  );
}
export default SecuritySettings;
