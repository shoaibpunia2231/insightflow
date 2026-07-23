"use client";

import React from "react";
import Link from "next/link";
import { Users, CreditCard, Activity, Shield, Terminal, ArrowRight, ShieldCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  const adminSections = [
    {
      title: "User Management",
      desc: "Manage user registrations, assign platform roles, and suspend/ban accounts.",
      href: "/admin/users",
      icon: Users,
      action: "Manage Users",
    },
    {
      title: "Billing & Subscriptions",
      desc: "Monitor invoices, subscription plans, tenant tokens, and Stripe webhooks.",
      href: "/admin/billing",
      icon: CreditCard,
      action: "View Billing",
    },
    {
      title: "System Resource Health",
      desc: "View server CPU loads, virtual memory allocation, and Celery worker queue sizes.",
      href: "/admin/system",
      icon: Activity,
      action: "Open Health Diagnostics",
    },
    {
      title: "Security Config & Logs",
      desc: "Modify MFA enforcement settings, session idle timeouts, and view audit events.",
      href: "/admin/security",
      icon: Shield,
      action: "Access Security Console",
    },
  ];

  return (
    <div className="flex flex-col gap-8 w-full text-left">
      {/* Header Banner */}
      <div className="flex flex-col gap-1 select-none">
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
          Administrator Command Center <Terminal className="w-5 h-5 text-indigo-400" />
        </h2>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
          Platform-wide controls and diagnostic parameters
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {adminSections.map((section, idx) => {
          const Icon = section.icon;
          return (
            <Card key={idx} className="p-6 flex flex-col justify-between min-h-[180px]">
              <CardHeader className="p-0 mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4 select-none">
                  <Icon className="w-5 h-5 text-indigo-400" />
                </div>
                <CardTitle className="text-base uppercase tracking-wider font-bold">
                  {section.title}
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 font-medium">
                  {section.desc}
                </CardDescription>
              </CardHeader>
              <div className="mt-2 select-none">
                <Link href={section.href}>
                  <Button size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    {section.action}
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Auditing Warning */}
      <Card className="p-6 bg-rose-500/5 border-rose-500/20 flex items-start gap-4 select-none">
        <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-450 shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-1">
          <h5 className="font-bold text-sm text-slate-200 uppercase tracking-wider">Console Auditing Rules</h5>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            In compliance with SOC2 security standards, all administrative modifications, user suspensions, billing tier overrides, and session impersonations automatically trigger signed audit log entries.
          </p>
        </div>
      </Card>
    </div>
  );
}
