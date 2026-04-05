package com.expensemanager.service;

import com.expensemanager.dto.ExpenseDTO;
import com.expensemanager.entity.Expense;
import com.expensemanager.entity.User;
import com.expensemanager.exception.ResourceNotFoundException;
import com.expensemanager.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserService userService;

    public Expense addExpense(ExpenseDTO dto, String username) {
        User user = userService.getUserByUsername(username);
        Expense expense = Expense.builder()
                .user(user)
                .description(dto.getDescription())
                .amount(dto.getAmount())
                .category(dto.getCategory())
                .date(dto.getDate())
                .notes(dto.getNotes())
                .build();
        return expenseRepository.save(expense);
    }

    public List<Expense> getExpenses(String username, String keyword, LocalDate from, LocalDate to) {
        User user = userService.getUserByUsername(username);

        boolean hasKeyword = keyword != null && !keyword.isBlank();
        boolean hasDateRange = from != null && to != null;

        if (hasKeyword && hasDateRange) {
            return expenseRepository.findByUserAndDateBetweenAndDescriptionContainingIgnoreCaseOrderByDateDesc(
                    user, from, to, keyword);
        } else if (hasKeyword) {
            return expenseRepository.findByUserAndDescriptionContainingIgnoreCaseOrderByDateDesc(user, keyword);
        } else if (hasDateRange) {
            return expenseRepository.findByUserAndDateBetweenOrderByDateDesc(user, from, to);
        } else {
            return expenseRepository.findByUserOrderByDateDesc(user);
        }
    }

    public Expense updateExpense(Long id, ExpenseDTO dto, String username) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id));

        if (!expense.getUser().getUsername().equals(username)) {
            throw new SecurityException("You do not own this expense");
        }

        expense.setDescription(dto.getDescription());
        expense.setAmount(dto.getAmount());
        expense.setCategory(dto.getCategory());
        expense.setDate(dto.getDate());
        expense.setNotes(dto.getNotes());
        return expenseRepository.save(expense);
    }

    public void deleteExpense(Long id, String username) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id));

        if (!expense.getUser().getUsername().equals(username)) {
            throw new SecurityException("You do not own this expense");
        }

        expenseRepository.delete(expense);
    }

    public List<Map<String, Object>> getExpenseSummary(String username, String view, Integer year, Integer month) {
        User user = userService.getUserByUsername(username);

        LocalDate from;
        LocalDate to;
        LocalDate now = LocalDate.now();

        switch (view != null ? view.toUpperCase() : "MONTHLY") {
            case "DAILY" -> {
                from = now;
                to = now;
            }
            case "YEARLY" -> {
                int y = year != null ? year : now.getYear();
                from = LocalDate.of(y, 1, 1);
                to = LocalDate.of(y, 12, 31);
            }
            default -> {
                int y = year != null ? year : now.getYear();
                int m = month != null ? month : now.getMonthValue();
                from = LocalDate.of(y, m, 1);
                to = YearMonth.of(y, m).atEndOfMonth();
            }
        }

        List<Object[]> raw = expenseRepository.sumByCategoryForPeriod(user, from, to);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : raw) {
            Map<String, Object> item = new HashMap<>();
            item.put("category", row[0].toString());
            item.put("amount", row[1]);
            result.add(item);
        }
        return result;
    }

    public List<Map<String, Object>> getMonthlyBarData(String username) {
        User user = userService.getUserByUsername(username);
        List<Object[]> raw = expenseRepository.monthlyTotals(user.getId());
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : raw) {
            Map<String, Object> item = new HashMap<>();
            item.put("year", row[0]);
            item.put("month", row[1]);
            item.put("total", row[2]);
            result.add(item);
        }
        return result;
    }

    public List<Expense> getRecentExpenses(String username, int count) {
        User user = userService.getUserByUsername(username);
        return expenseRepository.findTop5ByUserOrderByDateDesc(user);
    }

    public BigDecimal getCurrentMonthTotal(String username) {
        User user = userService.getUserByUsername(username);
        LocalDate now = LocalDate.now();
        LocalDate from = LocalDate.of(now.getYear(), now.getMonthValue(), 1);
        LocalDate to = YearMonth.of(now.getYear(), now.getMonthValue()).atEndOfMonth();
        List<Expense> expenses = expenseRepository.findByUserAndDateBetweenOrderByDateDesc(user, from, to);
        return expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
