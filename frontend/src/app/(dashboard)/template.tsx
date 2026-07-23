"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";

export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="h-full w-full flex flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
