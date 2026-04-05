import { useForm } from "react-hook-form";
import { useAddOrUpdateIncome } from "../../hooks/useIncome.js";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";
import { MONTHS } from "../../utils/format.js";

export default function AddIncomeForm({ onSuccess, defaultMonth, defaultYear }) {
  const now = new Date();
  const mutation = useAddOrUpdateIncome();

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      month: defaultMonth ?? now.getMonth() + 1,
      year: defaultYear ?? now.getFullYear(),
      salary: "",
      investment: "",
      notes: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      await mutation.mutateAsync({
        ...data,
        month: Number(data.month),
        year: Number(data.year),
      });
      onSuccess?.();
    } catch (err) {
      console.error(err);
    }
  };

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Month"
          error={errors.month?.message}
          {...register("month", { required: true })}
        >
          {MONTHS.map((m, i) => (
            <option key={i} value={i + 1}>{m}</option>
          ))}
        </Select>
        <Select
          label="Year"
          error={errors.year?.message}
          {...register("year", { required: true })}
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </Select>
      </div>

      <Input
        label="Salary (₹)"
        type="number"
        step="0.01"
        min="0"
        placeholder="85000"
        error={errors.salary?.message}
        {...register("salary", { required: "Salary is required", min: { value: 0, message: "Must be ≥ 0" } })}
      />

      <Input
        label="Investment / SIP (₹)"
        type="number"
        step="0.01"
        min="0"
        placeholder="10000"
        error={errors.investment?.message}
        {...register("investment", { required: "Investment is required", min: { value: 0, message: "Must be ≥ 0" } })}
      />

      <Input
        label="Notes (optional)"
        placeholder="Any notes..."
        {...register("notes")}
      />

      <div className="flex justify-end pt-2">
        <Button type="submit" loading={mutation.isPending}>
          Save Income
        </Button>
      </div>
    </form>
  );
}
