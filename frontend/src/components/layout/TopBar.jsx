import { useLocation } from "react-router-dom";
import { Menu, Plus } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import Button from "../ui/Button.jsx";
import { useState } from "react";
import Modal from "../ui/Modal.jsx";
import AddExpenseForm from "../expenses/AddExpenseForm.jsx";
import { useQueryClient } from "@tanstack/react-query";

const routeTitles = {
  "/": "Dashboard",
  "/expenses": "Expenses",
  "/income": "Income",
  "/trading": "Trading",
  "/admin": "Admin",
};

export default function TopBar({ onMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const queryClient = useQueryClient();

  const title = routeTitles[location.pathname] || "Expense Manager";

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-6 bg-surface border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-muted text-text-secondary"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-xl font-heading font-semibold text-text-primary">{title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={() => setAddExpenseOpen(true)}
            className="gap-1.5"
          >
            <Plus size={16} />
            Add Expense
          </Button>

          <div className="flex items-center gap-2 pl-3 border-l border-border">
            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-medium">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <span className="text-sm font-medium text-text-secondary hidden sm:block">
              {user?.username}
            </span>
          </div>
        </div>
      </header>

      <Modal
        open={addExpenseOpen}
        onClose={() => setAddExpenseOpen(false)}
        title="Add Expense"
      >
        <AddExpenseForm
          onSuccess={() => {
            setAddExpenseOpen(false);
            queryClient.invalidateQueries({ queryKey: ["expenses"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
          }}
          onCancel={() => setAddExpenseOpen(false)}
        />
      </Modal>
    </>
  );
}
