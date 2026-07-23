"use client";

import React from "react";
import { PieChart as ReChartsPie, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface PieChartProps {
  data: any[];
  nameKey: string;
  dataKey: string;
  colors?: string[];
  height?: number;
}

export function PieChart({ data, nameKey, dataKey, colors = ["#6366f1", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e"], height = 300 }: PieChartProps) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReChartsPie>
          <Tooltip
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
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748b",
              paddingTop: "10px"
            }}
          />
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            labelLine={false}
            outerRadius={90}
            innerRadius={55}
            paddingAngle={3}
            dataKey={dataKey}
            nameKey={nameKey}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} stroke="rgba(15, 23, 42, 0.5)" strokeWidth={2} />
            ))}
          </Pie>
        </ReChartsPie>
      </ResponsiveContainer>
    </div>
  );
}
export default PieChart;
