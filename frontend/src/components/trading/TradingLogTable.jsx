import { Trash2 } from "lucide-react";
import Badge from "../ui/Badge.jsx";
import Spinner from "../ui/Spinner.jsx";
import { formatINR } from "../../utils/format.js";

export default function TradingLogTable({ logs = [], isLoading, onDelete }) {
  if (isLoading) return <Spinner size={28} className="py-12" />;

  if (!logs.length) {
    return (
      <div className="text-center py-12 text-text-secondary text-sm">
        No trading logs found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-2 text-text-secondary font-medium">Date</th>
            <th className="text-left py-3 px-2 text-text-secondary font-medium">Instrument</th>
            <th className="text-left py-3 px-2 text-text-secondary font-medium">Type</th>
            <th className="text-right py-3 px-2 text-text-secondary font-medium">Amount</th>
            <th className="text-right py-3 px-2 text-text-secondary font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b border-border last:border-0 hover:bg-muted/50">
              <td className="py-3 px-2 text-text-secondary whitespace-nowrap">{log.tradeDate}</td>
              <td className="py-3 px-2 text-text-primary">
                <div>{log.instrument}</div>
                {log.notes && <div className="text-xs text-text-disabled mt-0.5">{log.notes}</div>}
              </td>
              <td className="py-3 px-2">
                <Badge type="trade" value={log.tradeType} />
              </td>
              <td className={`py-3 px-2 text-right font-medium whitespace-nowrap ${
                log.tradeType === "PROFIT" ? "text-green-600" : "text-red-600"
              }`}>
                {log.tradeType === "LOSS" ? "-" : "+"}{formatINR(log.amount)}
              </td>
              <td className="py-3 px-2 text-right">
                <button
                  onClick={() => onDelete?.(log.id)}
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
  );
}
