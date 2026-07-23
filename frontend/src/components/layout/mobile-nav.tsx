"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  BarChart3,
  Upload,
  MessageSquare,
  Settings,
  Users,
  CreditCard,
  Activity,
  Shield,
  LogOut,
  X,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const user = session?.user as any;
  const isAdmin = user?.role === "SYSTEM_ADMIN" || user?.role === "admin";

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { label: "Upload Files", href: "/dashboard/upload", icon: Upload },
    { label: "AI Copilot", href: "/dashboard/ai-chat", icon: MessageSquare },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  const adminItems = [
    { label: "Manage Users", href: "/admin/users", icon: Users },
    { label: "Billing & Plans", href: "/admin/billing", icon: CreditCard },
    { label: "System Health", href: "/admin/system", icon: Activity },
    { label: "Security & Logs", href: "/admin/security", icon: Shield },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-80 max-w-[85vw] h-full bg-slate-950 border-r border-slate-800 flex flex-col p-6 shadow-2xl z-10 overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800/80">
              <Link href="/dashboard" onClick={onClose} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-base text-slate-100 tracking-tight">
                  InsightFlow<span className="text-indigo-500">.</span>
                </span>
              </Link>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nav Menu */}
            <div className="flex-1 flex flex-col gap-6 overflow-y-auto">
              <div className="flex flex-col gap-1">
                {navItems.map((item, idx) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={idx}
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all select-none relative group",
                        isActive
                          ? "text-indigo-400 bg-indigo-500/10"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                      )}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Admin Panel links */}
              {isAdmin && (
                <div className="flex flex-col gap-1 border-t border-slate-800/60 pt-4">
                  <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest select-none mb-1">
                    Admin Panel
                  </span>
                  {adminItems.map((item, idx) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;

                    return (
                      <Link
                        key={idx}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all select-none relative group",
                          isActive
                            ? "text-indigo-400 bg-indigo-500/10"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                        )}
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-auto border-t border-slate-800/80 pt-4 flex flex-col gap-2">
              <button
                onClick={() => signOut({ callbackUrl: "/sign-in" })}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm text-rose-400 hover:bg-rose-500/10 transition-colors w-full cursor-pointer"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
export default MobileNav;
