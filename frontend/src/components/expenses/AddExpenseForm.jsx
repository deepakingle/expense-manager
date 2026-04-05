import { useForm } from "react-hook-form";
import { useAddExpense, useUpdateExpense } from "../../hooks/useExpenses.js";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";
import { CATEGORIES } from "../../utils/format.js";

export default function AddExpenseForm({ onSuccess, onCancel, defaultValues }) {
  const isEdit = !!defaultValues?.id;
  const addExpense = useAddExpense();
  const updateExpense = useUpdateExpense();
  const mutation = isEdit ? updateExpense : addExpense;

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: defaultValues || {
      date: new Date().toISOString().split("T")[0],
    },
  });

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        await mutation.mutateAsync({ id: defaultValues.id, data });
      } else {
        await mutation.mutateAsync(data);
      }
      onSuccess?.();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Description"
        placeholder="e.g. Grocery shopping"
        error={errors.description?.message}
        {...register("description", { required: "Description is required" })}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Amount (₹)"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register("amount", { required: "Amount is required", min: { value: 0.01, message: "Must be > 0" } })}
        />
        <Input
          label="Date"
          type="date"
          error={errors.date?.message}
          {...register("date", { required: "Date is required" })}
        />
      </div>

      <Select
        label="Category"
        error={errors.category?.message}
        {...register("category", { required: "Category is required" })}
      >
        <option value="">Select category</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </Select>

      <Input
        label="Notes (optional)"
        placeholder="Any additional notes..."
        {...register("notes")}
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={mutation.isPending}>
          {isEdit ? "Update Expense" : "Add Expense"}
        </Button>
      </div>
    </form>
  );
}
