package com.expensemanager.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class DashboardSummaryDTO {
    private BigDecimal currentMonthExpenses;
    private BigDecimal currentMonthIncome;
    private BigDecimal currentMonthInvestment;
    private BigDecimal foProfitThisMonth;
    private BigDecimal foLossThisMonth;
    private BigDecimal foNetThisMonth;
    private List<CategoryAmount> topCategories;
    private List<ExpenseDTO> recentExpenses;

    @Data
    @Builder
    public static class CategoryAmount {
        private String category;
        private BigDecimal amount;
    }
}
