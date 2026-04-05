import { useState } from "react";
import { Plus } from "lucide-react";
import { useTradingLogs, useDeleteTradingLog, useTradingSummary } from "../hooks/useTradingLogs.js";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import TradingLogTable from "../components/trading/TradingLogTable.jsx";
import AddTradingLogForm from "../components/trading/AddTradingLogForm.jsx";
import { formatINR } from "../utils/format.js";

export default function TradingPage() {
  const [addOpen, setAddOpen] = useState(false);
  const { data: logs, isLoading } = useTradingLogs();
  const { data: summary } = useTradingSummary();
  const deleteMutation = useDeleteTradingLog();

  const handleDelete = async (id) => {
    if (window.confirm("Delete this trading log?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const net = Number(summary?.net ?? 0);

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="text-center">
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide">Total Profit</p>
          <p className="text-2xl font-heading font-bold text-green-600 mt-1">
            {formatINR(summary?.totalProfit)}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide">Total Loss</p>
          <p className="text-2xl font-heading font-bold text-red-600 mt-1">
            {formatINR(summary?.totalLoss)}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide">Net P&L</p>
          <p className={`text-2xl font-heading font-bold mt-1 ${net >= 0 ? "text-green-600" : "text-red-600"}`}>
            {net >= 0 ? "+" : ""}{formatINR(net)}
          </p>
        </Card>
      </div>

      {/* Header + Table */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-text-primary">Trading Logs</h3>
          <Button onClick={() => setAddOpen(true)} className="gap-1.5">
            <Plus size={16} />
            Add Trade
          </Button>
        </div>
        <TradingLogTable logs={logs} isLoading={isLoading} onDelete={handleDelete} />
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Trade">
        <AddTradingLogForm
          onSuccess={() => setAddOpen(false)}
          onCancel={() => setAddOpen(false)}
        />
      </Modal>
    </div>
  );
}
