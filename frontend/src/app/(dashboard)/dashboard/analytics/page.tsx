"use client";

import React, { useState } from "react";
import { Download, Calendar, Filter, FileSpreadsheet, RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { BarChart } from "@/components/charts/bar-chart";
import { LineChart } from "@/components/charts/line-chart";
import { PieChart } from "@/components/charts/pie-chart";
import { ScatterChart } from "@/components/charts/scatter-chart";

// Mock data sets
const mockMonthlyPerformance = [
  { label: "Product A", sales: 4500, margin: 2800, inventory: 120 },
  { label: "Product B", sales: 5200, margin: 3100, inventory: 85 },
  { label: "Product C", sales: 3100, margin: 1800, inventory: 240 },
  { label: "Product D", sales: 6800, margin: 4200, inventory: 50 },
  { label: "Product E", sales: 7400, margin: 4900, inventory: 30 },
];

const mockSourceBreakdown = [
  { name: "Organic Search", value: 420 },
  { name: "Direct Traffic", value: 280 },
  { name: "Referrals", value: 150 },
  { name: "Social Media", value: 95 },
];

const mockCorrelationPoints = [
  { adSpend: 200, revenue: 1200 },
  { adSpend: 350, revenue: 2100 },
  { adSpend: 150, revenue: 950 },
  { adSpend: 500, revenue: 3200 },
  { adSpend: 400, revenue: 2600 },
  { adSpend: 600, revenue: 3800 },
];

export default function AnalyticsPage() {
  const toast = useToast();
  const [fileFilter, setFileFilter] = useState("all-files");
  const [timeFilter, setTimeFilter] = useState("30-days");

  const exportReport = () => {
    toast.success("PDF Executive Summary export generated. Download started.");
  };

  return (
    <div className="flex flex-col gap-8 w-full text-center">
      {/* Header Banner */}
      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-center gap-4 select-none w-full">
        <div className="flex flex-col gap-1 items-center text-center">
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
            Advanced Data Visualizations
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            Explore interactive graphics compiled from your data files
          </p>
        </div>

        <div className="flex justify-center gap-3 sm:absolute sm:right-0">
          <Button size="sm" onClick={exportReport} leftIcon={<Download className="w-4 h-4" />}>
            Export PDF Summary
          </Button>
        </div>
      </div>

      {/* Filter Action Bar */}
      <Card className="p-4 flex flex-col sm:flex-row gap-4 items-center bg-slate-900/30">
        <div className="flex items-center gap-2 select-none text-slate-400 font-semibold text-xs shrink-0">
          <Filter className="w-4 h-4" />
          <span>Filters:</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          <Select
            value={fileFilter}
            onChange={(e) => setFileFilter(e.target.value)}
            className="h-10 bg-slate-950/60 border-slate-800"
          >
            <option value="all-files">All Active Datasets</option>
            <option value="sales-q3">Sales_Q3_2026.csv</option>
            <option value="feedback-csv">Customer_Feedback.csv</option>
          </Select>

          <Select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="h-10 bg-slate-950/60 border-slate-800"
          >
            <option value="30-days">Last 30 Days</option>
            <option value="90-days">Last Quarter (Q3)</option>
            <option value="year">Full Year (2026)</option>
          </Select>
        </div>
      </Card>

      {/* Visual Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales bar chart */}
        <Card className="p-6 flex flex-col gap-4">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest">
            Sales Performance by Product line
          </h4>
          <BarChart data={mockMonthlyPerformance} xKey="label" yKeys={["sales", "margin"]} />
        </Card>

        {/* Growth line chart */}
        <Card className="p-6 flex flex-col gap-4">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest">
            Active Inventory Level Index
          </h4>
          <LineChart data={mockMonthlyPerformance} xKey="label" yKeys={["inventory"]} colors={["#f59e0b"]} />
        </Card>

        {/* Lead source Pie chart */}
        <Card className="p-6 flex flex-col gap-4">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest">
            Acquisition Source Share
          </h4>
          <div className="flex-1 flex items-center justify-center min-h-[250px]">
            <PieChart data={mockSourceBreakdown} nameKey="name" dataKey="value" />
          </div>
        </Card>

        {/* Marketing Spend Scatter chart */}
        <Card className="p-6 flex flex-col gap-4">
          <h4 className="font-bold text-sm text-slate-200 uppercase tracking-widest">
            Correlation: Ad Spend vs Revenue
          </h4>
          <ScatterChart data={mockCorrelationPoints} xKey="adSpend" yKey="revenue" name="Ad Campaigns" />
        </Card>
      </div>
    </div>
  );
}
