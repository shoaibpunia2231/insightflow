"use client";

import React from "react";
import { ScatterChart as ReChartsScatter, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface ScatterChartProps {
  data: any[];
  xKey: string;
  yKey: string;
  name?: string;
  color?: string;
  height?: number;
}

export function ScatterChart({ data, xKey, yKey, name = "Data Points", color = "#6366f1", height = 300 }: ScatterChartProps) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReChartsScatter margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
          <XAxis
            type="number"
            dataKey={xKey}
            name={xKey}
            stroke="#64748b"
            fontSize={10}
            fontWeight={600}
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis
            type="number"
            dataKey={yKey}
            name={yKey}
            stroke="#64748b"
            fontSize={10}
            fontWeight={600}
            tickLine={false}
            axisLine={false}
            dx={-10}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={{
              background: "rgba(15, 23, 42, 0.95)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "12px",
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)",
              fontSize: "12px",
              color: "#e2e8f0"
            }}
          />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748b",
              paddingBottom: "10px"
            }}
          />
          <Scatter name={name} data={data} fill={color} />
        </ReChartsScatter>
      </ResponsiveContainer>
    </div>
  );
}
export default ScatterChart;
