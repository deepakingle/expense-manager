package com.expensemanager.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class IncomeDTO {
    private Long id;

    @NotNull
    @Positive
    private BigDecimal salary;

    @NotNull
    @Positive
    private BigDecimal investment;

    @NotNull
    private Integer month;

    @NotNull
    private Integer year;

    private String notes;
}
