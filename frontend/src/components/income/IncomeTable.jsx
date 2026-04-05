import { Trash2 } from "lucide-react";
import Spinner from "../ui/Spinner.jsx";
import { formatINR, MONTHS } from "../../utils/format.js";

export default function IncomeTable({ income = [], isLoading, onDelete }) {
  if (isLoading) return <Spinner size={28} className="py-12" />;

  if (!income.length) {
    return (
      <div className="text-center py-12 text-text-secondary text-sm">
        No income records found
      </div>
    );
  }

  // Group by year
  const grouped = income.reduce((acc, item) => {
    if (!acc[item.year]) acc[item.year] = [];
    acc[item.year].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.entries(grouped)
        .sort(([a], [b]) => Number(b) - Number(a))
        .map(([year, items]) => (
          <div key={year}>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">{year}</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 text-text-secondary font-medium">Month</th>
                    <th className="text-right py-2 px-2 text-text-secondary font-medium">Salary</th>
                    <th className="text-right py-2 px-2 text-text-secondary font-medium">Investment</th>
                    <th className="text-right py-2 px-2 text-text-secondary font-medium">Total</th>
                    <th className="text-right py-2 px-2 text-text-secondary font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                      <td className="py-3 px-2 text-text-primary font-medium">
                        {MONTHS[item.month - 1]}
                      </td>
                      <td className="py-3 px-2 text-right text-text-primary">
                        {formatINR(item.salary)}
                      </td>
                      <td className="py-3 px-2 text-right text-primary-600">
                        {formatINR(item.investment)}
                      </td>
                      <td className="py-3 px-2 text-right font-semibold text-text-primary">
                        {formatINR(Number(item.salary) + Number(item.investment))}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => onDelete?.(item.id)}
                          className="p-1.5 rounded hover:bg-red-50 text-text-secondary hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
    </div>
  );
}
