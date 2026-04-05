import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axiosClient.js";

export function useTradingLogs(from, to) {
  const params = {};
  if (from) params.from = from;
  if (to) params.to = to;

  return useQuery({
    queryKey: ["trading", from, to],
    queryFn: () => api.get("/trading", { params }).then(r => r.data),
  });
}

export function useAddTradingLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post("/trading", data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trading"] });
      queryClient.invalidateQueries({ queryKey: ["trading-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteTradingLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/trading/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trading"] });
      queryClient.invalidateQueries({ queryKey: ["trading-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useTradingSummary() {
  return useQuery({
    queryKey: ["trading-summary"],
    queryFn: () => api.get("/trading/summary").then(r => r.data),
  });
}
