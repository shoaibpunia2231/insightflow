"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import Skeleton from "./skeleton";

export interface Column<T> {
  header: string;
  accessorKey: keyof T | string;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  pageSize?: number;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  isLoading = false,
  emptyMessage = "No results found.",
  pageSize = 10,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);

  const handleSort = (key: string) => {
    setSortConfig((prev) => {
      if (prev?.key === key) {
        if (prev.direction === "asc") {
          return { key, direction: "desc" };
        }
        return null;
      }
      return { key, direction: "asc" };
    });
  };

  const getSortedData = () => {
    if (!sortConfig) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (aVal === undefined || bVal === undefined) return 0;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
      }

      const aString = String(aVal).toLowerCase();
      const bString = String(bVal).toLowerCase();

      if (aString < bString) return sortConfig.direction === "asc" ? -1 : 1;
      if (aString > bString) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  };

  const sortedData = getSortedData();
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="flex flex-col w-full border border-white/5 rounded-2xl bg-slate-900/40 backdrop-blur-md overflow-hidden">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm text-slate-300">
          <thead>
            <tr className="border-b border-white/5 bg-slate-950/20 font-semibold text-slate-400">
              {columns.map((col, idx) => {
                const accessor = String(col.accessorKey);
                const isSorted = sortConfig?.key === accessor;
                const isSortable = col.sortable;

                return (
                  <th
                    key={idx}
                    onClick={() => isSortable && handleSort(accessor)}
                    className={cn(
                      "px-6 py-4 select-none",
                      isSortable && "cursor-pointer hover:text-slate-200"
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      {col.header}
                      {isSortable && (
                        <span>
                          {isSorted ? (
                            sortConfig.direction === "asc" ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )
                          ) : (
                            <ChevronsUpDown className="w-3.5 h-3.5 opacity-40" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: 3 }).map((_, rIdx) => (
                <tr key={rIdx} className="border-b border-white/5">
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="px-6 py-4">
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading && paginatedData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-500 font-medium">
                  {emptyMessage}
                </td>
              </tr>
            )}

            {!isLoading &&
              paginatedData.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="border-b border-white/5 last:border-0 hover:bg-slate-800/20 transition-colors"
                >
                  {columns.map((col, cIdx) => {
                    const cellContent = col.cell ? col.cell(row) : row[col.accessorKey];
                    return (
                      <td key={cIdx} className="px-6 py-3.5 align-middle">
                        {cellContent}
                      </td>
                    );
                  })}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/5 bg-slate-950/10">
          <div className="text-xs text-slate-500 font-semibold select-none">
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} records
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800/60 disabled:opacity-40 disabled:pointer-events-none text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pNum = idx + 1;
              const isCurrent = currentPage === pNum;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(pNum)}
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs select-none cursor-pointer border transition-colors",
                    isCurrent
                      ? "bg-indigo-600 text-slate-100 border-indigo-500 shadow-sm"
                      : "bg-transparent text-slate-400 border-slate-800 hover:bg-slate-800/60 hover:text-slate-200"
                  )}
                >
                  {pNum}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800/60 disabled:opacity-40 disabled:pointer-events-none text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export default DataTable;
