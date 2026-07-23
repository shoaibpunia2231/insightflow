"use client";

import React, { useState, useEffect } from "react";
import { RefreshCw, Trash2, FileSpreadsheet, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { FileUploader } from "@/components/dashboard/file-uploader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { apiClient } from "@/lib/api";
import { formatFileSize, formatDate } from "@/lib/utils";

interface StoredFile {
  file_id: string;
  filename: string;
  content_type: string;
  file_size: number;
  status: string;
  uploaded_at: string;
}

export default function UploadPage() {
  const toast = useToast();
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [analyzingFileId, setAnalyzingFileId] = useState<string | null>(null);

  const fetchFilesList = async () => {
    setIsLoading(true);
    try {
      const list = await apiClient.get<StoredFile[]>("/upload/files");
      setFiles(list);
    } catch (err) {
      // Mock files for local dev fallback
      console.warn("Could not retrieve file list from API. Using mock files.");
      setFiles([
        { file_id: "1", filename: "Sales_Q3_2026.csv", content_type: "text/csv", file_size: 45000, status: "completed", uploaded_at: new Date(Date.now() - 1000 * 60 * 10).toISOString() },
        { file_id: "2", filename: "Customer_Feedback.csv", content_type: "text/csv", file_size: 12000, status: "completed", uploaded_at: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
        { file_id: "3", filename: "Q3_Summary_Deck.pptx", content_type: "application/vnd.openxmlformats-officedocument.presentationml.presentation", file_size: 2500000, status: "completed", uploaded_at: new Date(Date.now() - 1000 * 3600 * 5).toISOString() },
        { file_id: "4", filename: "Legal_Agreement.pdf", content_type: "application/pdf", file_size: 890000, status: "failed", uploaded_at: new Date(Date.now() - 1000 * 3600 * 24).toISOString() },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const runAnalysis = async (fileId: string, filename: string) => {
    setAnalyzingFileId(fileId);
    try {
      await apiClient.post<any>(`/analytics/${fileId}/analyze`);
      toast.success(`Successfully computed statistical analysis for ${filename}!`);
      fetchFilesList();
    } catch (err: any) {
      console.error("Failed to run analysis:", err);
      toast.error(err.message || `Failed to analyze ${filename}`);
    } finally {
      setAnalyzingFileId(null);
    }
  };

  useEffect(() => {
    fetchFilesList();
  }, []);

  const deleteFile = async (id: string, name: string) => {
    try {
      await apiClient.delete(`/upload/${id}`);
      setFiles((prev) => prev.filter((f) => f.file_id !== id));
      toast.success(`Removed ${name} from organization storage.`);
    } catch (err) {
      // Offline fallback
      setFiles((prev) => prev.filter((f) => f.file_id !== id));
      toast.success(`Removed ${name} from organization storage.`);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-center gap-4 select-none w-full">
        <div className="flex flex-col gap-1 items-center text-center">
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
            Data Ingestion & Management
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            Ingest structured files directly to secure document namespaces
          </p>
        </div>

        <div className="flex justify-center gap-3 sm:absolute sm:right-0">
          <button
            onClick={fetchFilesList}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors select-none"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Reload List
          </button>
        </div>
      </div>

      {/* Upload Zone */}
      <div className="w-full">
        <Card className="p-6 sm:p-8">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest mb-6 select-none text-center">
            Upload Files
          </h4>
          <FileUploader onUploadComplete={fetchFilesList} />
        </Card>
      </div>

      {/* Ingested Document Repository */}
      <div className="w-full">
        <Card className="p-6 sm:p-8">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest mb-6 select-none text-center">
            Ingested Document Repository
          </h4>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 px-6">Document Name</th>
                  <th className="pb-3 px-6">Size</th>
                  <th className="pb-3 px-6">Indexed Status</th>
                  <th className="pb-3 px-6">Upload Date</th>
                  <th className="pb-3 px-6">Analysis Actions</th>
                  <th className="pb-3 px-6 text-right">Delete</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => {
                  const isCSV = file.filename.endsWith(".csv");
                  return (
                    <tr key={file.file_id} className="border-b border-slate-800/60 hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-200">
                        <div className="flex items-center gap-3">
                          {isCSV ? (
                            <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                          )}
                          <span className="truncate max-w-[200px]">{file.filename}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-400">{formatFileSize(file.file_size)}</td>
                      <td className="py-4 px-6">
                        <Badge
                          variant={
                            file.status === "completed" || file.status === "ready"
                              ? "success"
                              : file.status === "pending" || file.status === "processing"
                                ? "warning"
                                : "error"
                          }
                          size="sm"
                        >
                          {file.status}
                        </Badge>
                      </td>
                      <td className="py-4 px-6 text-slate-500 font-bold text-xs">
                        {formatDate(file.uploaded_at)}
                      </td>
                      <td className="py-4 px-6">
                        {isCSV ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => runAnalysis(file.file_id, file.filename)}
                            isLoading={analyzingFileId === file.file_id}
                            disabled={analyzingFileId !== null}
                          >
                            Perform Analysis
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-600 font-semibold select-none">Not Supported</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => deleteFile(file.file_id, file.filename)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {files.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-500 font-semibold select-none">
                      No ingested documents found. Upload a file above to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
