package com.expensemanager.controller;

import com.expensemanager.dto.IncomeDTO;
import com.expensemanager.entity.Income;
import com.expensemanager.service.IncomeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/income")
@RequiredArgsConstructor
public class IncomeController {

    private final IncomeService incomeService;

    @GetMapping
    public ResponseEntity<List<Income>> getAllIncome(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(incomeService.getAllIncome(userDetails.getUsername()));
    }

    @PostMapping
    public ResponseEntity<Income> addOrUpdateIncome(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody IncomeDTO dto) {
        return ResponseEntity.ok(incomeService.addOrUpdateIncome(dto, userDetails.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIncome(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        incomeService.deleteIncome(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
