import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { formatINR } from "../../utils/format.js";

const COLORS = [
  "#1a73e8","#ea4335","#34a853","#fbbc04","#ff6d00",
  "#46bdc6","#7c4dff","#f06292","#00897b","#8d6e63",
];

// Income segment names get distinct fixed colors so they always stand out
const INCOME_COLORS = {
  "Salary":           "#34a853",
  "Investment / SIP": "#1a73e8",
  "F&O Profit":       "#00897b",
  "F&O Loss":         "#ea4335",
};

export default function ExpensePieChart({ data = [], emptyMessage = "No data for this period" }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-text-secondary text-sm">
        {emptyMessage}
      </div>
    );
  }

  const chartData = data.map((d) => ({
    name: d.category,
    value: Number(d.amount),
  }));

  // Track which color index to use for non-income (expense) segments
  let expenseColorIdx = 0;
  const EXPENSE_PALETTE = ["#fbbc04","#ff6d00","#46bdc6","#7c4dff","#f06292","#8d6e63","#5f6368","#ff8a65","#a1887f","#4db6ac"];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="45%"
          outerRadius={105}
          dataKey="value"
          label={false}
        >
          {chartData.map((entry, i) => {
            const color = INCOME_COLORS[entry.name]
              ?? EXPENSE_PALETTE[expenseColorIdx++ % EXPENSE_PALETTE.length];
            return <Cell key={i} fill={color} />;
          })}
        </Pie>
        <Tooltip
          formatter={(val, name) => [formatINR(val), name]}
          contentStyle={{ fontSize: 12 }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span style={{ fontSize: 11, color: "#5f6368" }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
