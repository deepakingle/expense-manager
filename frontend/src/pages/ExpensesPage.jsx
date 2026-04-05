import { useState } from "react";
import { Plus } from "lucide-react";
import {
  useExpenses,
  useDeleteExpense,
  useExpenseSummary,
} from "../hooks/useExpenses.js";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import ExpenseTable from "../components/expenses/ExpenseTable.jsx";
import ExpenseFilters from "../components/expenses/ExpenseFilters.jsx";
import AddExpenseForm from "../components/expenses/AddExpenseForm.jsx";
import ExpensePieChart from "../components/charts/ExpensePieChart.jsx";

const VIEWS = ["DAILY", "MONTHLY", "YEARLY"];

export default function ExpensesPage() {
  const [filters, setFilters] = useState({ keyword: "", from: "", to: "" });
  const [addOpen, setAddOpen] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [chartView, setChartView] = useState("MONTHLY");

  const now = new Date();
  const { data: expenses, isLoading } = useExpenses({
    keyword: filters.keyword || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  });

  const { data: summaryData } = useExpenseSummary(
    chartView,
    now.getFullYear(),
    now.getMonth() + 1
  );

  const deleteExpense = useDeleteExpense();

  const handleDelete = async (id) => {
    if (window.confirm("Delete this expense?")) {
      await deleteExpense.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-text-secondary text-sm">Manage your expenses</p>
        <Button onClick={() => setAddOpen(true)} className="gap-1.5">
          <Plus size={16} />
          Add Expense
        </Button>
      </div>

      {/* Filters + Table */}
      <Card>
        <div className="mb-4">
          <ExpenseFilters filters={filters} onChange={setFilters} />
        </div>
        <ExpenseTable
          expenses={expenses}
          isLoading={isLoading}
          onEdit={(exp) => setEditExpense(exp)}
          onDelete={handleDelete}
        />
      </Card>

      {/* Chart Tabs */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-semibold text-text-primary">Expense Summary</h3>
            <div className="flex gap-1 bg-muted rounded-lg p-1">
              {VIEWS.map((v) => (
                <button
                  key={v}
                  onClick={() => setChartView(v)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    chartView === v
                      ? "bg-white text-primary-600 shadow-sm"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </Card.Header>
        <ExpensePieChart data={summaryData ?? []} emptyMessage="No expense data for this period" />
      </Card>

      {/* Add Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Expense">
        <AddExpenseForm
          onSuccess={() => setAddOpen(false)}
          onCancel={() => setAddOpen(false)}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={!!editExpense}
        onClose={() => setEditExpense(null)}
        title="Edit Expense"
      >
        <AddExpenseForm
          defaultValues={editExpense}
          onSuccess={() => setEditExpense(null)}
          onCancel={() => setEditExpense(null)}
        />
      </Modal>
    </div>
  );
}
