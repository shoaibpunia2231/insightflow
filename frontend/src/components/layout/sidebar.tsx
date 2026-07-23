"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { motion } from "motion/react";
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
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { useSidebar } from "@/hooks/use-sidebar";
import { cn } from "@/lib/utils";
import Avatar from "../ui/avatar";

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { isOpen, toggle } = useSidebar();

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
    <motion.aside
      layout
      initial={{ width: isOpen ? 280 : 76 }}
      animate={{ width: isOpen ? 280 : 76 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="hidden md:flex flex-col h-screen shrink-0 border-r border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50"
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-white/5">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          {isOpen && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold text-base text-slate-100 tracking-tight"
            >
              InsightFlow<span className="text-indigo-500">.</span>
            </motion.span>
          )}
        </Link>
        {isOpen && (
          <button
            onClick={toggle}
            className="p-1 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav Menu */}
      <div className={cn("flex-1 px-3 py-4 flex flex-col gap-6", isOpen ? "overflow-y-auto" : "overflow-visible")}>
        {/* Core Sections */}
        <div className="flex flex-col gap-1">
          {navItems.map((item, idx) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={idx}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all relative group select-none",
                  isActive
                    ? "text-indigo-400 bg-indigo-500/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-sidebar-nav"
                    className="absolute -left-3 w-1 h-3/5 rounded-r-full bg-indigo-500"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-indigo-400" : "text-slate-400 group-hover:text-slate-300")} />
                {isOpen && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {item.label}
                  </motion.span>
                )}
                {!isOpen && (
                  <div className="absolute left-full ml-4 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap shadow-xl">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* System Administration (Admins Only) */}
        {isAdmin && (
          <div className="flex flex-col gap-1.5 border-t border-white/5 pt-4">
            {isOpen && (
              <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest select-none mb-1">
                Admin Panel
              </span>
            )}
            {adminItems.map((item, idx) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={idx}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all relative group select-none",
                    isActive
                      ? "text-indigo-400 bg-indigo-500/10"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-sidebar-nav"
                      className="absolute -left-3 w-1 h-3/5 rounded-r-full bg-indigo-500"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-indigo-400" : "text-slate-400 group-hover:text-slate-300")} />
                  {isOpen && (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      {item.label}
                    </motion.span>
                  )}
                  {!isOpen && (
                    <div className="absolute left-full ml-4 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap shadow-xl">
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* User Session Footer */}
      <div className="p-3 border-t border-white/5 flex flex-col gap-2 bg-slate-950/20">
        <div className="flex items-center gap-3 p-2 rounded-xl">
          <Avatar
            name={user?.name || "User"}
            src={user?.image || undefined}
            size="sm"
            isOnline
          />
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col flex-1 overflow-hidden"
            >
              <span className="font-semibold text-sm text-slate-200 truncate select-none">
                {user?.name || "Member User"}
              </span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide select-none">
                {user?.role || "standard user"}
              </span>
            </motion.div>
          )}
        </div>
        
        {/* Toggle Collapse Button if closed */}
        {!isOpen && (
          <button
            onClick={toggle}
            className="flex items-center justify-center p-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={() => signOut({ callbackUrl: "/sign-in" })}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm text-rose-400 hover:bg-rose-500/10 transition-colors w-full cursor-pointer select-none relative group",
            !isOpen && "justify-center"
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {isOpen && <span>Sign Out</span>}
          {!isOpen && (
            <div className="absolute left-full ml-4 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap shadow-xl">
              Sign Out
            </div>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
export default Sidebar;
