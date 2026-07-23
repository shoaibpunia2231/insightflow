"use client";

import React from "react";
import { AreaChart } from "../charts/area-chart";
import { PieChart } from "../charts/pie-chart";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { DataTable, Column } from "../ui/data-table";

interface TenantUsage {
  organization: string;
  plan: string;
  tokensUsed: number;
  apiCalls: number;
  cost: number;
}

const mockTenants: TenantUsage[] = [
  { organization: "Acme Corp", plan: "ENTERPRISE", tokensUsed: 1250000, apiCalls: 8400, cost: 450.0 },
  { organization: "Stark Industries", plan: "ENTERPRISE", tokensUsed: 890000, apiCalls: 5200, cost: 320.0 },
  { organization: "Wayne Enterprises", plan: "PRO", tokensUsed: 320000, apiCalls: 2100, cost: 79.0 },
  { organization: "Cyberdyne Systems", plan: "PRO", tokensUsed: 410000, apiCalls: 2600, cost: 79.0 },
  { organization: "Umbrella Corp", plan: "FREE", tokensUsed: 15000, apiCalls: 120, cost: 0.0 },
];

const mockPlanDistribution = [
  { name: "Free", value: 45 },
  { name: "Pro", value: 32 },
  { name: "Enterprise", value: 12 },
];

const mockRevenueOverTime = [
  { month: "Jan", revenue: 8500, expenses: 3200 },
  { month: "Feb", revenue: 9800, expenses: 3500 },
  { month: "Mar", revenue: 11000, expenses: 3900 },
  { month: "Apr", revenue: 10500, expenses: 3700 },
  { month: "May", revenue: 13200, expenses: 4200 },
  { month: "Jun", revenue: 15000, expenses: 4500 },
];

export function BillingPanel() {
  const columns: Column<TenantUsage>[] = [
    {
      header: "Organization Client",
      accessorKey: "organization",
      cell: (row) => <span className="font-semibold text-slate-200">{row.organization}</span>,
      sortable: true,
    },
    {
      header: "Plan Tier",
      accessorKey: "plan",
      cell: (row) => (
        <Badge variant={row.plan === "ENTERPRISE" ? "error" : row.plan === "PRO" ? "warning" : "default"} size="sm">
          {row.plan}
        </Badge>
      ),
      sortable: true,
    },
    {
      header: "Tokens Drilled (RAG)",
      accessorKey: "tokensUsed",
      cell: (row) => <span className="font-semibold text-slate-300">{row.tokensUsed.toLocaleString()}</span>,
      sortable: true,
    },
    {
      header: "API Executions",
      accessorKey: "apiCalls",
      cell: (row) => <span className="font-semibold text-slate-300">{row.apiCalls.toLocaleString()}</span>,
      sortable: true,
    },
    {
      header: "Monthly Invoiced",
      accessorKey: "cost",
      cell: (row) => <span className="font-bold text-emerald-400">${row.cost.toFixed(2)}</span>,
      sortable: true,
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full text-left">
      <div className="flex justify-between items-center select-none">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Subscription Metrics & Stripe Webhook Config
        </span>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
          Stripe Webhooks:{" "}
          <Badge variant="success" size="sm" className="ml-1">
            Active
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Area Chart */}
        <Card className="p-6 lg:col-span-2 flex flex-col gap-4">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-wider">
            Monthly Invoiced ARR Growth
          </h4>
          <AreaChart data={mockRevenueOverTime} xKey="month" yKeys={["revenue", "expenses"]} />
        </Card>

        {/* Plan distribution */}
        <Card className="p-6 flex flex-col gap-4">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-wider">
            Plan Distribution
          </h4>
          <div className="flex-1 flex items-center justify-center">
            <PieChart data={mockPlanDistribution} nameKey="name" dataKey="value" />
          </div>
        </Card>
      </div>

      {/* Tenant Usage Grid */}
      <div className="flex flex-col gap-3">
        <h4 className="font-bold text-sm text-slate-200 uppercase tracking-wider">
          API & Token Usage by Tenant
        </h4>
        <DataTable columns={columns} data={mockTenants} />
      </div>
    </div>
  );
}
export default BillingPanel;
