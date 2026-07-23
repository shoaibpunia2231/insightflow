"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Bell, Menu, User, Settings, LogOut, ChevronRight } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import Avatar from "../ui/avatar";

export function Navbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const user = session?.user;

  // Compute breadcrumbs
  const getBreadcrumbs = () => {
    const parts = pathname.split("/").filter(Boolean);
    return parts.map((part, idx) => {
      const isLast = idx === parts.length - 1;
      const formatted = part.charAt(0).toUpperCase() + part.slice(1).replace("-", " ");
      return {
        label: formatted,
        href: "/" + parts.slice(0, idx + 1).join("/"),
        isLast,
      };
    });
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-slate-950/60 backdrop-blur-xl sticky top-0 z-40 select-none">
      {/* Breadcrumbs & Mobile Trigger */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors md:hidden shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <span className="hover:text-slate-300 cursor-pointer">Platform</span>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              <span className={cn(crumb.isLast ? "text-indigo-400 font-bold" : "hover:text-slate-300 cursor-pointer")}>
                {crumb.label}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden md:flex items-center relative w-64">
          <Search className="w-4 h-4 absolute left-3 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search dashboards... (⌘K)"
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs text-slate-300 focus:outline-none focus:bg-slate-950 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 placeholder:text-slate-500 transition-all"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-all cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 shadow shadow-indigo-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-4 flex flex-col gap-3 text-xs text-left">
              <div className="font-bold text-slate-200 border-b border-slate-800/80 pb-2 flex justify-between items-center">
                <span>Notifications</span>
                <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded-md">New</span>
              </div>
              <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto">
                <div className="flex flex-col gap-0.5 hover:bg-slate-800/20 p-1.5 rounded-lg">
                  <p className="font-semibold text-slate-300">Sales_Q3.csv processed successfully</p>
                  <p className="text-[10px] text-slate-500">2 minutes ago</p>
                </div>
                <div className="flex flex-col gap-0.5 hover:bg-slate-800/20 p-1.5 rounded-lg">
                  <p className="font-semibold text-slate-300">AI analysis anomaly detected in Revenue</p>
                  <p className="text-[10px] text-slate-500">1 hour ago</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-900/60 transition-all cursor-pointer"
          >
            <Avatar name={user?.name || "User"} src={user?.image || undefined} size="xs" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 flex flex-col text-xs text-left z-50">
              <div className="px-3 py-2 border-b border-slate-800/80">
                <p className="font-semibold text-slate-200 truncate">{user?.name || "User Member"}</p>
                <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
              </div>
              <div className="flex flex-col gap-0.5 mt-1">
                <button
                  onClick={() => signOut({ callbackUrl: "/sign-in" })}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer w-full text-left font-semibold"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
export default Navbar;
