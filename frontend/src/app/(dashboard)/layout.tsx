"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Collapsible Sidebar (Desktop) */}
      <Sidebar />

      {/* Mobile Drawer Navigation (Slide-in) */}
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

        {/* Dashboard Pages */}
        <main className="flex-1 overflow-y-auto relative p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
