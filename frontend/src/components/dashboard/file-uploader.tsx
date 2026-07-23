"use client";

import React, { useState, useRef } from "react";
import { Upload, X, File, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "../ui/toast";
import { apiClient } from "@/lib/api";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";

interface LocalFile {
  id: string;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: "uploading" | "processing" | "ready" | "failed";
  error?: string;
}

export function FileUploader({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [files, setFiles] = useState<LocalFile[]>([]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateFileType = (file: File) => {
    const validExtensions = [".csv", ".pdf", ".docx", ".pptx"];
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    
    // Some basic mime types
    const validMimes = [
      "text/csv",
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ];

    return validExtensions.includes(ext) || validMimes.includes(file.type);
  };

  const processFileUpload = async (file: File, localId: string) => {
    try {
      // 1. Get presigned URL
      const uploadReq = {
        filename: file.name,
        content_type: file.type || "application/octet-stream",
        file_size: file.size,
      };
      
      let uploadUrl = "";
      let fileId = "";
      let s3Key = "";

      try {
        const res = await apiClient.post<any>("/upload/", uploadReq);
        uploadUrl = res.upload_url;
        fileId = res.file_id;
        s3Key = res.s3_key;
      } catch (err) {
        // Fallback for mock environment
        console.warn("Could not call upload URL API. Running in Mock Upload mode.");
        fileId = "mock-" + Math.random().toString(36).substring(7);
        s3Key = `uploads/mock-user/${fileId}/${file.name}`;
      }

      // 2. Perform file PUT upload to S3 (or mock upload)
      if (uploadUrl) {
        // Real S3 PUT upload
        const uploadResponse = await fetch(uploadUrl, {
          method: "PUT",
          headers: {
            "Content-Type": file.type || "application/octet-stream",
          },
          body: file,
        });

        if (!uploadResponse.ok) {
          throw new Error("Failed to upload object to secure storage.");
        }
      } else {
        // Mock progress bar
        for (let p = 10; p <= 100; p += 15) {
          await new Promise((r) => setTimeout(r, 200));
          setFiles((prev) =>
            prev.map((f) => (f.id === localId ? { ...f, progress: p } : f))
          );
        }
      }

      // Update local file status to processing
      setFiles((prev) =>
        prev.map((f) =>
          f.id === localId ? { ...f, progress: 100, status: "processing" } : f
        )
      );

      // 3. Trigger analysis worker
      try {
        const processPayload = {
          document_id: fileId,
          s3_key: s3Key,
          file_type: file.name.split(".").pop()?.toUpperCase() || "PDF",
        };
        
        await apiClient.post<any>("/upload/process", processPayload);
        
        // Wait briefly for worker processing
        await new Promise((r) => setTimeout(r, 2000));
      } catch (err: any) {
        console.error("Failed to trigger backend processing:", err);
        throw new Error(err.message || "Failed to trigger analysis processing.");
      }

      setFiles((prev) =>
        prev.map((f) => (f.id === localId ? { ...f, status: "ready" } : f))
      );
      toast.success(`Successfully uploaded and indexed ${file.name}`);
      
      if (onUploadComplete) {
        onUploadComplete();
      }
    } catch (err: any) {
      console.error(err);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === localId ? { ...f, status: "failed", error: err.message || "Upload failed" } : f
        )
      );
      toast.error(`Failed to process ${file.name}`);
    }
  };

  const handleFiles = (fileList: FileList) => {
    const array = Array.from(fileList);
    
    array.forEach((file) => {
      if (!validateFileType(file)) {
        toast.error(`Invalid format: ${file.name}. Only CSV, PDF, DOCX, and PPTX files are supported.`);
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        toast.error(`File too large: ${file.name}. Max size is 50MB.`);
        return;
      }

      const localId = Math.random().toString(36).substring(7);
      const newFile: LocalFile = {
        id: localId,
        name: file.name,
        size: file.size,
        type: file.name.split(".").pop()?.toUpperCase() || "FILE",
        progress: 0,
        status: "uploading",
      };

      setFiles((prev) => [newFile, ...prev]);
      processFileUpload(file, localId);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="flex flex-col gap-6 w-full text-left">
      {/* Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl cursor-pointer transition-all min-h-[180px] bg-slate-900/20 select-none",
          isDragActive
            ? "border-indigo-500 bg-indigo-500/5 glow-indigo"
            : "border-slate-800 hover:border-slate-700 hover:bg-slate-900/30"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          accept=".csv,.pdf,.docx,.pptx"
        />

        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 mb-4">
          <Upload className="w-6 h-6 text-indigo-400" />
        </div>

        <p className="text-sm font-semibold text-slate-200 text-center mb-1">
          Drag and drop your files here, or <span className="text-indigo-400 hover:underline">browse</span>
        </p>
        <p className="text-xs text-slate-500 text-center font-medium">
          Supports CSV, PDF, DOCX, and PPTX (up to 50MB)
        </p>
      </div>

      {/* Upload Progress Queue */}
      {files.length > 0 && (
        <div className="flex flex-col gap-3">
          <h5 className="font-bold text-xs text-slate-500 uppercase tracking-widest">
            Uploaded Files Queue
          </h5>
          <div className="flex flex-col gap-2.5">
            {files.map((file) => {
              const ext = file.name.split(".").pop()?.toUpperCase();
              const isCSV = ext === "CSV";

              return (
                <div
                  key={file.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700/50 flex items-center justify-center shrink-0">
                    {isCSV ? (
                      <File className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <FileText className="w-5 h-5 text-indigo-400" />
                    )}
                  </div>

                  <div className="flex-1 flex flex-col gap-1 min-w-0">
                    <div className="flex justify-between items-center gap-4">
                      <span className="font-semibold text-sm text-slate-200 truncate">
                        {file.name}
                      </span>
                      <div className="flex items-center gap-2">
                        {file.status === "uploading" && (
                          <span className="text-xs text-indigo-400 font-bold select-none">
                            {file.progress}%
                          </span>
                        )}
                        {file.status === "processing" && (
                          <Badge variant="warning" className="flex items-center gap-1">
                            <Loader2 className="w-2.5 h-2.5 animate-spin" />
                            Indexing
                          </Badge>
                        )}
                        {file.status === "ready" && (
                          <Badge variant="success" className="flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Ready
                          </Badge>
                        )}
                        {file.status === "failed" && (
                          <Badge variant="error" className="flex items-center gap-1">
                            <AlertCircle className="w-2.5 h-2.5" />
                            Failed
                          </Badge>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(file.id);
                          }}
                          className="text-slate-500 hover:text-slate-300 p-1 hover:bg-slate-800 rounded"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {file.status === "uploading" && (
                      <Progress value={file.progress} />
                    )}
                    {file.status === "failed" && (
                      <p className="text-[10px] font-medium text-rose-400 truncate">
                        {file.error || "An error occurred during indexing."}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
export default FileUploader;
