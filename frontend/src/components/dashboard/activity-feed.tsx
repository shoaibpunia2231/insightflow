"use client";

import React from "react";
import { motion } from "motion/react";
import { FileSpreadsheet, FileText, Settings, UserPlus, Database, MessageSquare } from "lucide-react";
import Avatar from "../ui/avatar";
import { formatRelativeTime } from "@/lib/utils";
import { apiClient } from "@/lib/api";

export function ActivityFeed() {
  const [activities, setActivities] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchActivities() {
      try {
        const files = await apiClient.get<any[]>("/upload/files");
        const fileActivities = files.map((file) => ({
          id: file.file_id,
          user: { name: "You" },
          action: "uploaded and indexed",
          target: file.filename,
          time: file.uploaded_at || new Date().toISOString(),
          type: "file" as const,
          status: file.status,
        }));
        setActivities(fileActivities);
      } catch (err) {
        console.error("Failed to load activities:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchActivities();
  }, []);

  return (
    <div className="flex flex-col gap-5 w-full text-center">
      <div className="flex justify-center items-center select-none w-full">
        <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest text-center">
          Recent Platform Activity
        </h4>
      </div>

      {isLoading ? (
        <p className="text-xs text-slate-500 font-medium">Loading activities...</p>
      ) : activities.length === 0 ? (
        <p className="text-xs text-slate-500 font-medium select-none">
          No recent activities. Upload a document to get started!
        </p>
      ) : (
        <div className="flex flex-col gap-4 relative pl-4 border-l border-slate-800">
          {activities.map((act, idx) => {
            return (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-start gap-4 relative group"
              >
                {/* Point Indicator */}
                <div className="absolute -left-[21px] mt-1.5 w-2.5 h-2.5 rounded-full bg-slate-950 border-2 border-indigo-500 group-hover:bg-indigo-400 transition-colors" />

                <Avatar name={act.user.name} size="xs" className="mt-0.5" />
                <div className="flex flex-col flex-1 gap-0.5">
                  <p className="text-xs text-slate-300 font-medium">
                    <span className="font-bold text-slate-200">{act.user.name}</span>{" "}
                    {act.action}{" "}
                    <span className="font-semibold text-indigo-400">{act.target}</span>
                  </p>
                  <div className="flex items-center gap-2 select-none">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="text-[10px] text-slate-500 font-bold">
                      {formatRelativeTime(act.time)} • Status: {act.status}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ActivityFeed;
