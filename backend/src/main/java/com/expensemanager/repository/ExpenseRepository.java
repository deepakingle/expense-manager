package com.expensemanager.repository;

import com.expensemanager.entity.Expense;
import com.expensemanager.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByUserOrderByDateDesc(User user);

    List<Expense> findByUserAndDateBetweenOrderByDateDesc(User user, LocalDate from, LocalDate to);

    List<Expense> findByUserAndDescriptionContainingIgnoreCaseOrderByDateDesc(User user, String keyword);

    List<Expense> findByUserAndDateBetweenAndDescriptionContainingIgnoreCaseOrderByDateDesc(
            User user, LocalDate from, LocalDate to, String keyword);

    @Query("SELECT e.category, SUM(e.amount) FROM Expense e WHERE e.user = :user AND e.date >= :from AND e.date <= :to GROUP BY e.category")
    List<Object[]> sumByCategoryForPeriod(@Param("user") User user, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query(value = "SELECT strftime('%Y', date) as year, strftime('%m', date) as month, SUM(amount) as total FROM expenses WHERE user_id = :userId GROUP BY strftime('%Y', date), strftime('%m', date) ORDER BY strftime('%Y', date), strftime('%m', date)", nativeQuery = true)
    List<Object[]> monthlyTotals(@Param("userId") Long userId);

    List<Expense> findTop5ByUserOrderByDateDesc(User user);
}
