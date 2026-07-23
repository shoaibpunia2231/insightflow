"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { SidebarProvider } from "@/hooks/use-sidebar";
import { ToastProvider } from "@/components/ui/toast";

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <SidebarProvider>
        <ToastProvider>{children}</ToastProvider>
      </SidebarProvider>
    </SessionProvider>
  );
}
