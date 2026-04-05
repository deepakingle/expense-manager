import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axiosClient.js";

export function useIncome() {
  return useQuery({
    queryKey: ["income"],
    queryFn: () => api.get("/income").then(r => r.data),
  });
}

export function useAddOrUpdateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post("/income", data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["income"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/income/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["income"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
