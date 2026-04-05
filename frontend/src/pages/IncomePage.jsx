import { useIncome, useDeleteIncome } from "../hooks/useIncome.js";
import Card from "../components/ui/Card.jsx";
import AddIncomeForm from "../components/income/AddIncomeForm.jsx";
import IncomeTable from "../components/income/IncomeTable.jsx";
import { useQueryClient } from "@tanstack/react-query";

export default function IncomePage() {
  const { data: income, isLoading } = useIncome();
  const deleteIncome = useDeleteIncome();
  const queryClient = useQueryClient();

  const handleDelete = async (id) => {
    if (window.confirm("Delete this income record?")) {
      await deleteIncome.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add/Update Form */}
      <Card>
        <Card.Header>
          <h3 className="font-heading font-semibold text-text-primary">
            Add / Update Monthly Income
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Adding income for a month that already exists will update it
          </p>
        </Card.Header>
        <AddIncomeForm
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ["income"] })}
        />
      </Card>

      {/* Table */}
      <Card>
        <Card.Header>
          <h3 className="font-heading font-semibold text-text-primary">Income History</h3>
        </Card.Header>
        <IncomeTable income={income} isLoading={isLoading} onDelete={handleDelete} />
      </Card>
    </div>
  );
}
