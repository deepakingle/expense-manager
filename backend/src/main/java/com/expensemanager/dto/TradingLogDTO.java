package com.expensemanager.dto;

import com.expensemanager.entity.TradingLog;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TradingLogDTO {
    private Long id;

    @NotNull
    private LocalDate tradeDate;

    @NotBlank
    private String instrument;

    @NotNull
    private TradingLog.TradeType tradeType;

    @NotNull
    @Positive
    private BigDecimal amount;

    private String notes;
}
