"use client";

import React from "react";
import { Shield } from "lucide-react";
import { SecuritySettings } from "@/components/admin/security-settings";

export default function AdminSecurityPage() {
  return (
    <div className="flex flex-col gap-8 w-full text-left">
      {/* Header */}
      <div className="flex flex-col gap-1 select-none">
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
          Security Controls & Console Logs <Shield className="w-5 h-5 text-indigo-400" />
        </h2>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
          Manage platform access rules, session timers, and audit logs
        </p>
      </div>

      <SecuritySettings />
    </div>
  );
}
