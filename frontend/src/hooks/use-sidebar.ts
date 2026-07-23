"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useMediaQuery } from "./use-media-query";

interface SidebarContextType {
  isOpen: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [isOpen, setIsOpen] = useState(true);

  // Load from localStorage or set defaults
  useEffect(() => {
    const stored = localStorage.getItem("sidebar-open");
    if (stored !== null) {
      setIsOpen(stored === "true" && !isMobile);
    } else {
      setIsOpen(!isMobile);
    }
  }, [isMobile]);

  const toggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar-open", String(next));
      return next;
    });
  }, []);

  const open = useCallback(() => {
    setIsOpen(true);
    localStorage.setItem("sidebar-open", "true");
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    localStorage.setItem("sidebar-open", "false");
  }, []);

  return React.createElement(
    SidebarContext.Provider,
    { value: { isOpen, toggle, open, close } },
    children
  );
}

export function useSidebar(): SidebarContextType {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return context;
}
