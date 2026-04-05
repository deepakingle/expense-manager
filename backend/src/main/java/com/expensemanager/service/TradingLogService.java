package com.expensemanager.service;

import com.expensemanager.dto.TradingLogDTO;
import com.expensemanager.entity.TradingLog;
import com.expensemanager.entity.User;
import com.expensemanager.exception.ResourceNotFoundException;
import com.expensemanager.repository.TradingLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TradingLogService {

    private final TradingLogRepository tradingLogRepository;
    private final UserService userService;

    public TradingLog addLog(TradingLogDTO dto, String username) {
        User user = userService.getUserByUsername(username);
        TradingLog log = TradingLog.builder()
                .user(user)
                .tradeDate(dto.getTradeDate())
                .instrument(dto.getInstrument())
                .tradeType(dto.getTradeType())
                .amount(dto.getAmount())
                .notes(dto.getNotes())
                .build();
        return tradingLogRepository.save(log);
    }

    public List<TradingLog> getLogs(String username, LocalDate from, LocalDate to) {
        User user = userService.getUserByUsername(username);
        if (from != null && to != null) {
            return tradingLogRepository.findByUserAndTradeDateBetweenOrderByTradeDateDesc(user, from, to);
        }
        return tradingLogRepository.findByUserOrderByTradeDateDesc(user);
    }

    public void deleteLog(Long id, String username) {
        TradingLog log = tradingLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Trading log not found: " + id));

        if (!log.getUser().getUsername().equals(username)) {
            throw new SecurityException("You do not own this trading log");
        }
        tradingLogRepository.delete(log);
    }

    public Map<String, BigDecimal> getSummary(String username) {
        List<TradingLog> logs = getLogs(username, null, null);

        BigDecimal totalProfit = logs.stream()
                .filter(l -> l.getTradeType() == TradingLog.TradeType.PROFIT)
                .map(TradingLog::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalLoss = logs.stream()
                .filter(l -> l.getTradeType() == TradingLog.TradeType.LOSS)
                .map(TradingLog::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> summary = new HashMap<>();
        summary.put("totalProfit", totalProfit);
        summary.put("totalLoss", totalLoss);
        summary.put("net", totalProfit.subtract(totalLoss));
        return summary;
    }

    public Map<String, BigDecimal> getCurrentMonthSummary(String username) {
        LocalDate now = LocalDate.now();
        LocalDate from = LocalDate.of(now.getYear(), now.getMonthValue(), 1);
        LocalDate to = now.withDayOfMonth(now.lengthOfMonth());

        List<TradingLog> logs = getLogs(username, from, to);

        BigDecimal profit = logs.stream()
                .filter(l -> l.getTradeType() == TradingLog.TradeType.PROFIT)
                .map(TradingLog::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal loss = logs.stream()
                .filter(l -> l.getTradeType() == TradingLog.TradeType.LOSS)
                .map(TradingLog::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> summary = new HashMap<>();
        summary.put("profit", profit);
        summary.put("loss", loss);
        summary.put("net", profit.subtract(loss));
        return summary;
    }
}
