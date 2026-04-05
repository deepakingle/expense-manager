import { useForm } from "react-hook-form";
import { useAddTradingLog } from "../../hooks/useTradingLogs.js";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";

export default function AddTradingLogForm({ onSuccess, onCancel }) {
  const mutation = useAddTradingLog();

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      tradeDate: new Date().toISOString().split("T")[0],
      tradeType: "PROFIT",
    },
  });

  const onSubmit = async (data) => {
    try {
      await mutation.mutateAsync(data);
      onSuccess?.();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Trade Date"
          type="date"
          error={errors.tradeDate?.message}
          {...register("tradeDate", { required: "Date is required" })}
        />
        <Select
          label="Trade Type"
          error={errors.tradeType?.message}
          {...register("tradeType", { required: true })}
        >
          <option value="PROFIT">PROFIT</option>
          <option value="LOSS">LOSS</option>
        </Select>
      </div>

      <Input
        label="Instrument"
        placeholder="e.g. NIFTY 24000 CE"
        error={errors.instrument?.message}
        {...register("instrument", { required: "Instrument is required" })}
      />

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
        label="Notes (optional)"
        placeholder="Strategy, lot size, etc."
        {...register("notes")}
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={mutation.isPending}>Add Trade</Button>
      </div>
    </form>
  );
}
