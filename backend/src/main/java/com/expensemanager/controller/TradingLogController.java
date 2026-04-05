package com.expensemanager.controller;

import com.expensemanager.dto.TradingLogDTO;
import com.expensemanager.entity.TradingLog;
import com.expensemanager.service.TradingLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/trading")
@RequiredArgsConstructor
public class TradingLogController {

    private final TradingLogService tradingLogService;

    @GetMapping
    public ResponseEntity<List<TradingLog>> getLogs(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(tradingLogService.getLogs(userDetails.getUsername(), from, to));
    }

    @PostMapping
    public ResponseEntity<TradingLog> addLog(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TradingLogDTO dto) {
        return ResponseEntity.ok(tradingLogService.addLog(dto, userDetails.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLog(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        tradingLogService.deleteLog(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, BigDecimal>> getSummary(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(tradingLogService.getSummary(userDetails.getUsername()));
    }
}
