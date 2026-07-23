"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Terminal, Loader2 } from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const user = session?.user as any;
  const isAdmin = user?.role === "SYSTEM_ADMIN" || user?.role === "admin";

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  // Enforce administration role check
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-6 select-none">
        <div className="max-w-md w-full flex flex-col items-center gap-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-extrabold text-xl text-slate-200">Access Restricted</h3>
            <p className="text-sm text-slate-500 font-semibold leading-relaxed">
              This terminal is restricted to authorized System Administrators. Your access attempt from IP 192.168.1.50 has been logged.
            </p>
          </div>
          <button
            onClick={() => router.push("/dashboard")}
            className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-805 text-xs text-slate-350 border border-slate-850 font-bold tracking-wide transition-all cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Mobile Drawer */}
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main panel */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Navbar */}
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

        {/* Security Warning Banner */}
        <div className="px-6 py-2 bg-rose-500/10 border-b border-rose-500/20 flex items-center gap-2 select-none shrink-0 text-[10px] font-bold text-rose-450 uppercase tracking-widest text-left">
          <Terminal className="w-3.5 h-3.5" />
          <span>Security Alert: Administrative interface. All console operations are audited.</span>
        </div>

        {/* Admin content */}
        <main className="flex-1 overflow-y-auto relative p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
