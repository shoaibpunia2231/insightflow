"use client";

import React, { useState } from "react";
import { Search, UserCheck, UserX, ShieldAlert, ArrowUpDown, MoreHorizontal, Shield } from "lucide-react";
import { DataTable, Column } from "../ui/data-table";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import Avatar from "../ui/avatar";
import { useToast } from "../ui/toast";
import { Button } from "../ui/button";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "SYSTEM_ADMIN" | "ACCOUNT_MANAGER" | "USER";
  status: "active" | "suspended" | "banned";
  plan: "FREE" | "PRO" | "ENTERPRISE";
  lastActive: string;
}

const mockUsers: AdminUser[] = [
  { id: "1", name: "Faisal Ahmed", email: "faisal@insightflow.ai", role: "SYSTEM_ADMIN", status: "active", plan: "ENTERPRISE", lastActive: "2026-07-18T00:15:00Z" },
  { id: "2", name: "Sarah Connor", email: "sarah.c@sky.net", role: "ACCOUNT_MANAGER", status: "active", plan: "PRO", lastActive: "2026-07-17T22:30:00Z" },
  { id: "3", name: "John Doe", email: "john@doe.com", role: "USER", status: "active", plan: "FREE", lastActive: "2026-07-17T18:45:00Z" },
  { id: "4", name: "Jane Smith", email: "jane.smith@sales.com", role: "USER", status: "suspended", plan: "PRO", lastActive: "2026-07-10T14:20:00Z" },
  { id: "5", name: "Miles Dyson", email: "dyson@cyberdyne.com", role: "USER", status: "banned", plan: "ENTERPRISE", lastActive: "2026-06-30T09:15:00Z" },
  { id: "6", name: "T-800", email: "terminator@cyberdyne.com", role: "USER", status: "active", plan: "FREE", lastActive: "2026-07-18T01:05:00Z" },
];

export function UserTable() {
  const toast = useToast();
  const [users, setUsers] = useState<AdminUser[]>(mockUsers);
  const [searchQuery, setSearchQuery] = useState("");

  const handleAction = (userId: string, action: "suspend" | "ban" | "activate" | "impersonate") => {
    if (action === "impersonate") {
      toast.success(`AUDIT LOG TRIGGERED: Impersonating user ${userId}. Logging debug session.`);
      return;
    }

    setUsers((prev) =>
      prev.map((user) => {
        if (user.id === userId) {
          const nextStatus = action === "activate" ? "active" : action === "suspend" ? "suspended" : "banned";
          toast.success(`Account for ${user.name} is now ${nextStatus}.`);
          return { ...user, status: nextStatus };
        }
        return user;
      })
    );
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns: Column<AdminUser>[] = [
    {
      header: "User Details",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div className="flex flex-col text-left">
            <span className="font-semibold text-slate-200">{row.name}</span>
            <span className="text-xs text-slate-500">{row.email}</span>
          </div>
        </div>
      ),
      sortable: true,
    },
    {
      header: "Platform Role",
      accessorKey: "role",
      cell: (row) => {
        const val = row.role;
        return (
          <Badge
            variant={val === "SYSTEM_ADMIN" ? "error" : val === "ACCOUNT_MANAGER" ? "warning" : "default"}
            size="sm"
          >
            {val.replace("_", " ")}
          </Badge>
        );
      },
      sortable: true,
    },
    {
      header: "Account Plan",
      accessorKey: "plan",
      cell: (row) => <span className="font-bold text-xs text-slate-400">{row.plan}</span>,
      sortable: true,
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (row) => {
        const status = row.status;
        return (
          <Badge variant={status === "active" ? "success" : status === "suspended" ? "warning" : "error"} size="sm">
            {status}
          </Badge>
        );
      },
      sortable: true,
    },
    {
      header: "Actions",
      accessorKey: "id",
      cell: (row) => (
        <div className="flex items-center gap-1">
          {row.status !== "active" ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleAction(row.id, "activate")}
              className="text-emerald-400 hover:bg-emerald-500/10"
              title="Activate Account"
            >
              <UserCheck className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleAction(row.id, "suspend")}
              className="text-amber-400 hover:bg-amber-500/10"
              title="Suspend Account"
            >
              <UserX className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleAction(row.id, "impersonate")}
            className="text-indigo-400 hover:bg-indigo-500/10"
            title="Impersonate User"
          >
            <Shield className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Filter by user details..."
          leadingIcon={<Search className="w-4 h-4" />}
          className="max-w-xs"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <DataTable columns={columns} data={filteredUsers} />
    </div>
  );
}
export default UserTable;
