import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { formatINR, MONTHS } from "../../utils/format.js";

export default function MonthlyBarChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-text-secondary text-sm">
        No data available
      </div>
    );
  }

  const last12 = data
    .filter((d) => d.year != null && d.month != null)
    .slice(-12)
    .map((d) => ({
      label: `${MONTHS[parseInt(d.month, 10) - 1] ?? d.month} ${d.year}`,
      total: Number(d.total),
    }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={last12} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e8eaed" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#5f6368" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 11, fill: "#5f6368" }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip formatter={(val) => formatINR(val)} labelStyle={{ color: "#202124" }} />
        <Bar dataKey="total" fill="#1a73e8" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
