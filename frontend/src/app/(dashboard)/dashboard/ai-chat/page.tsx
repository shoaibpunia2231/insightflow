"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, FileSpreadsheet, FileText, Layers } from "lucide-react";
import { ChatInterface } from "@/components/dashboard/chat-interface";
import { apiClient } from "@/lib/api";

interface StoredFile {
  file_id: string;
  filename: string;
  status: string;
}

export default function AIChatPage() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  const fetchFiles = async () => {
    try {
      const list = await apiClient.get<StoredFile[]>("/upload/files");
      setFiles(list.filter((f) => f.status === "completed" || f.status === "ready"));
    } catch (err) {
      setFiles([
        { file_id: "1", filename: "Sales_Q3_2026.csv", status: "completed" },
        { file_id: "2", filename: "Customer_Feedback.csv", status: "completed" },
        { file_id: "3", filename: "Q3_Summary_Deck.pptx", status: "completed" },
      ]);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const toggleFileSelect = (id: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col items-center h-[calc(100vh-80px)] w-full overflow-hidden relative">
      {/* Top Context Selector Bar (ChatGPT style model/context bar) */}
      <div className="flex items-center justify-between px-4 py-2.5 mb-2 rounded-xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-md shrink-0 select-none max-w-3xl mx-auto w-full">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Layers className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>Active Context:</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-0.5 no-scrollbar">
          {files.map((file) => {
            const isSelected = selectedFileIds.includes(file.file_id);
            const isCSV = file.filename.endsWith(".csv");

            return (
              <button
                key={file.file_id}
                onClick={() => toggleFileSelect(file.file_id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium select-none cursor-pointer transition-all shrink-0 ${
                  isSelected
                    ? "bg-indigo-600/20 border-indigo-500/80 text-indigo-300 shadow-sm"
                    : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {isCSV ? (
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                )}
                <span className="truncate max-w-[130px]">{file.filename}</span>
              </button>
            );
          })}

          {files.length === 0 && (
            <span className="text-xs text-slate-500 italic">
              No indexable files. General AI knowledge active.
            </span>
          )}
        </div>
      </div>

      {/* Main ChatGPT Interface Container */}
      <div className="flex-1 w-full flex flex-col items-center overflow-hidden">
        <ChatInterface selectedFileIds={selectedFileIds} />
      </div>
    </div>
  );
}

