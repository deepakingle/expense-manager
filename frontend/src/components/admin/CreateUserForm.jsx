import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axiosClient.js";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";

export default function CreateUserForm({ onSuccess, onCancel }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (data) => api.post("/admin/users", data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onSuccess?.();
    },
  });

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { role: "USER" },
  });

  const onSubmit = async (data) => {
    try {
      await mutation.mutateAsync(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Username"
        placeholder="Enter username"
        error={errors.username?.message}
        {...register("username", { required: "Username is required" })}
      />
      <Input
        label="Password"
        type="password"
        placeholder="Enter password"
        error={errors.password?.message}
        {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
      />
      <Select
        label="Role"
        error={errors.role?.message}
        {...register("role", { required: true })}
      >
        <option value="USER">USER</option>
        <option value="ADMIN">ADMIN</option>
      </Select>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={mutation.isPending}>Create User</Button>
      </div>
    </form>
  );
}
