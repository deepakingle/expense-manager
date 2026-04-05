import { useQuery } from "@tanstack/react-query";
import api from "../api/axiosClient.js";
import Card from "../components/ui/Card.jsx";
import Badge from "../components/ui/Badge.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import ExpensePieChart from "../components/charts/ExpensePieChart.jsx";
import MonthlyBarChart from "../components/charts/MonthlyBarChart.jsx";
import { formatINR, MONTHS } from "../utils/format.js";
import { TrendingUp, TrendingDown, Wallet, BarChart2 } from "lucide-react";
import { useMonthlyTotals } from "../hooks/useExpenses.js";

function buildOverviewData(summary) {
  if (!summary) return [];
  const items = [];

  // Income sources
  if (Number(summary.currentMonthIncome) > 0)
    items.push({ category: "Salary", amount: summary.currentMonthIncome });
  if (Number(summary.currentMonthInvestment) > 0)
    items.push({ category: "Investment / SIP", amount: summary.currentMonthInvestment });
  if (Number(summary.foProfitThisMonth) > 0)
    items.push({ category: "F&O Profit", amount: summary.foProfitThisMonth });
  if (Number(summary.foLossThisMonth) > 0)
    items.push({ category: "F&O Loss", amount: summary.foLossThisMonth });

  // Expense categories
  (summary.topCategories ?? []).forEach((c) =>
    items.push({ category: c.category, amount: c.amount })
  );

  return items;
}

function KPICard({ title, value, accent, icon: Icon, subtitle }) {
  return (
    <Card className="flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${accent}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-text-secondary font-medium uppercase tracking-wide">{title}</p>
        <p className="text-xl font-heading font-bold text-text-primary mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-text-secondary mt-0.5">{subtitle}</p>}
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.get("/dashboard/summary").then(r => r.data),
  });

  const { data: monthlyData } = useMonthlyTotals();

  if (isLoading) return <Spinner size={32} className="mt-16" />;

  const foNet = summary?.foNetThisMonth ?? 0;
  const foNetPositive = Number(foNet) >= 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          title="This Month's Expenses"
          value={formatINR(summary?.currentMonthExpenses)}
          accent="bg-red-500"
          icon={TrendingDown}
        />
        <KPICard
          title="Monthly Income"
          value={formatINR(summary?.currentMonthIncome)}
          accent="bg-green-500"
          icon={Wallet}
        />
        <KPICard
          title="Monthly Investment"
          value={formatINR(summary?.currentMonthInvestment)}
          accent="bg-primary-600"
          icon={BarChart2}
        />
        <KPICard
          title="F&O Net P&L"
          value={formatINR(foNet)}
          accent={foNetPositive ? "bg-green-500" : "bg-red-500"}
          icon={TrendingUp}
          subtitle={foNetPositive ? "Profitable month" : "Loss this month"}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <h3 className="font-heading font-semibold text-text-primary">
              Financial Overview — This Month
            </h3>
          </Card.Header>
          <ExpensePieChart data={buildOverviewData(summary)} />
        </Card>

        <Card>
          <Card.Header>
            <h3 className="font-heading font-semibold text-text-primary">
              Monthly Expenses (Last 12 Months)
            </h3>
          </Card.Header>
          <MonthlyBarChart data={monthlyData ?? []} />
        </Card>
      </div>

      {/* Recent Expenses */}
      <Card>
        <Card.Header>
          <h3 className="font-heading font-semibold text-text-primary">Recent Expenses</h3>
        </Card.Header>
        {!summary?.recentExpenses?.length ? (
          <p className="text-sm text-text-secondary">No recent expenses</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 text-text-secondary font-medium">Date</th>
                  <th className="text-left py-2 text-text-secondary font-medium">Description</th>
                  <th className="text-left py-2 text-text-secondary font-medium">Category</th>
                  <th className="text-right py-2 text-text-secondary font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentExpenses.map((exp) => (
                  <tr key={exp.id} className="border-b border-border last:border-0">
                    <td className="py-3 text-text-secondary">{exp.date}</td>
                    <td className="py-3 text-text-primary">{exp.description}</td>
                    <td className="py-3">
                      <Badge type="category" value={exp.category} />
                    </td>
                    <td className="py-3 text-right font-medium text-text-primary">
                      {formatINR(exp.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
