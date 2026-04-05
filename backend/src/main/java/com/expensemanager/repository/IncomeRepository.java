package com.expensemanager.repository;

import com.expensemanager.entity.Income;
import com.expensemanager.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface IncomeRepository extends JpaRepository<Income, Long> {
    Optional<Income> findByUserAndMonthAndYear(User user, int month, int year);
    List<Income> findByUserOrderByYearDescMonthDesc(User user);
}
