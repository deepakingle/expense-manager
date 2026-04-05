package com.expensemanager.repository;

import com.expensemanager.entity.TradingLog;
import com.expensemanager.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TradingLogRepository extends JpaRepository<TradingLog, Long> {
    List<TradingLog> findByUserOrderByTradeDateDesc(User user);
    List<TradingLog> findByUserAndTradeDateBetweenOrderByTradeDateDesc(User user, LocalDate from, LocalDate to);
}
