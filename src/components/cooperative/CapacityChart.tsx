"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export function CapacityChart({
  data,
}: {
  data: Array<{ name: string; committed: number; free: number }>;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#626D64" }} />
          <YAxis tick={{ fontSize: 11, fill: "#626D64" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F8F6EF",
              borderColor: "#DCDDD3",
              borderRadius: "6px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="committed" name="Committed Units" stackId="a" fill="#173F35" radius={[0, 0, 0, 0]} />
          <Bar dataKey="free" name="Free Capacity" stackId="a" fill="#A17A48" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
