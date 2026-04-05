import { Pencil, Trash2 } from "lucide-react";
import Badge from "../ui/Badge.jsx";
import Spinner from "../ui/Spinner.jsx";
import { formatINR } from "../../utils/format.js";

export default function ExpenseTable({ expenses = [], isLoading, onEdit, onDelete }) {
  if (isLoading) return <Spinner size={28} className="py-12" />;

  if (!expenses.length) {
    return (
      <div className="text-center py-12 text-text-secondary text-sm">
        No expenses found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-2 text-text-secondary font-medium">Date</th>
            <th className="text-left py-3 px-2 text-text-secondary font-medium">Description</th>
            <th className="text-left py-3 px-2 text-text-secondary font-medium">Category</th>
            <th className="text-right py-3 px-2 text-text-secondary font-medium">Amount</th>
            <th className="text-right py-3 px-2 text-text-secondary font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((exp) => (
            <tr key={exp.id} className="border-b border-border last:border-0 hover:bg-muted/50">
              <td className="py-3 px-2 text-text-secondary whitespace-nowrap">{exp.date}</td>
              <td className="py-3 px-2 text-text-primary">
                <div>{exp.description}</div>
                {exp.notes && <div className="text-xs text-text-disabled mt-0.5">{exp.notes}</div>}
              </td>
              <td className="py-3 px-2">
                <Badge type="category" value={exp.category} />
              </td>
              <td className="py-3 px-2 text-right font-medium text-text-primary whitespace-nowrap">
                {formatINR(exp.amount)}
              </td>
              <td className="py-3 px-2 text-right">
                <div className="flex justify-end gap-1">
                  <button
                    onClick={() => onEdit?.(exp)}
                    className="p-1.5 rounded hover:bg-primary-50 text-text-secondary hover:text-primary-600 transition-colors"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => onDelete?.(exp.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-text-secondary hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
