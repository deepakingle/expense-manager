package com.expensemanager.controller;

import com.expensemanager.dto.DashboardSummaryDTO;
import com.expensemanager.dto.ExpenseDTO;
import com.expensemanager.entity.Expense;
import com.expensemanager.entity.Income;
import com.expensemanager.service.ExpenseService;
import com.expensemanager.service.IncomeService;
import com.expensemanager.service.TradingLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ExpenseService expenseService;
    private final IncomeService incomeService;
    private final TradingLogService tradingLogService;

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDTO> getSummary(@AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails.getUsername();
        LocalDate now = LocalDate.now();

        BigDecimal currentMonthExpenses = expenseService.getCurrentMonthTotal(username);

        Income currentIncome = incomeService.getCurrentMonthIncome(username);
        BigDecimal salary = currentIncome != null ? currentIncome.getSalary() : BigDecimal.ZERO;
        BigDecimal investment = currentIncome != null ? currentIncome.getInvestment() : BigDecimal.ZERO;

        Map<String, BigDecimal> tradingSummary = tradingLogService.getCurrentMonthSummary(username);
        BigDecimal foProfit = tradingSummary.getOrDefault("profit", BigDecimal.ZERO);
        BigDecimal foLoss = tradingSummary.getOrDefault("loss", BigDecimal.ZERO);
        BigDecimal foNet = tradingSummary.getOrDefault("net", BigDecimal.ZERO);

        List<Map<String, Object>> categorySummary = expenseService.getExpenseSummary(
                username, "MONTHLY", now.getYear(), now.getMonthValue());

        List<DashboardSummaryDTO.CategoryAmount> topCategories = categorySummary.stream()
                .map(m -> DashboardSummaryDTO.CategoryAmount.builder()
                        .category(m.get("category").toString())
                        .amount(new BigDecimal(m.get("amount").toString()))
                        .build())
                .sorted((a, b) -> b.getAmount().compareTo(a.getAmount()))
                .limit(5)
                .collect(Collectors.toList());

        List<Expense> recentExpenseEntities = expenseService.getRecentExpenses(username, 5);
        List<ExpenseDTO> recentExpenses = recentExpenseEntities.stream()
                .map(e -> {
                    ExpenseDTO dto = new ExpenseDTO();
                    dto.setId(e.getId());
                    dto.setDescription(e.getDescription());
                    dto.setAmount(e.getAmount());
                    dto.setCategory(e.getCategory());
                    dto.setDate(e.getDate());
                    dto.setNotes(e.getNotes());
                    return dto;
                })
                .collect(Collectors.toList());

        DashboardSummaryDTO summary = DashboardSummaryDTO.builder()
                .currentMonthExpenses(currentMonthExpenses)
                .currentMonthIncome(salary)
                .currentMonthInvestment(investment)
                .foProfitThisMonth(foProfit)
                .foLossThisMonth(foLoss)
                .foNetThisMonth(foNet)
                .topCategories(topCategories)
                .recentExpenses(recentExpenses)
                .build();

        return ResponseEntity.ok(summary);
    }
}
