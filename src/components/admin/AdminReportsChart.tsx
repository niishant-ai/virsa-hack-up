"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export function AdminReportsChart({
  data,
}: {
  data: { district: string; products: number; passports: number }[];
}) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DCDDD3" />
          <XAxis dataKey="district" tick={{ fill: "#626D64", fontSize: 12 }} />
          <YAxis tick={{ fill: "#626D64", fontSize: 12 }} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F8F6EF",
              borderColor: "#DCDDD3",
              borderRadius: "4px",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="products" name="Listed Products" fill="#173F35" radius={[3, 3, 0, 0]} />
          <Bar dataKey="passports" name="Craft Passports" fill="#A17A48" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
