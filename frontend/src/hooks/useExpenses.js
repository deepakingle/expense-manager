import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axiosClient.js";

export function useExpenses(filters = {}) {
  const params = {};
  if (filters.keyword) params.keyword = filters.keyword;
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;

  return useQuery({
    queryKey: ["expenses", filters],
    queryFn: () => api.get("/expenses", { params }).then(r => r.data),
  });
}

export function useAddExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post("/expenses", data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => api.put(`/expenses/${id}`, data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/expenses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useExpenseSummary(view, year, month) {
  return useQuery({
    queryKey: ["expenses-summary", view, year, month],
    queryFn: () =>
      api.get("/expenses/summary", { params: { view, year, month } }).then(r => r.data),
  });
}

export function useMonthlyTotals() {
  return useQuery({
    queryKey: ["monthly-totals"],
    queryFn: () => api.get("/expenses/monthly-totals").then(r => r.data),
  });
}
