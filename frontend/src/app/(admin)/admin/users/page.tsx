"use client";

import React from "react";
import { Users } from "lucide-react";
import { UserTable } from "@/components/admin/user-table";
import { Card } from "@/components/ui/card";

export default function AdminUsersPage() {
  return (
    <div className="flex flex-col gap-8 w-full text-left">
      {/* Header */}
      <div className="flex flex-col gap-1 select-none">
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
          User Account Management <Users className="w-5 h-5 text-indigo-400" />
        </h2>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
          Audit registrations, suspend accounts, and impersonate sessions
        </p>
      </div>

      <Card className="p-6">
        <UserTable />
      </Card>
    </div>
  );
}
