package com.expensemanager.service;

import com.expensemanager.dto.IncomeDTO;
import com.expensemanager.entity.Income;
import com.expensemanager.entity.User;
import com.expensemanager.exception.ResourceNotFoundException;
import com.expensemanager.repository.IncomeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class IncomeService {

    private final IncomeRepository incomeRepository;
    private final UserService userService;

    public Income addOrUpdateIncome(IncomeDTO dto, String username) {
        User user = userService.getUserByUsername(username);
        Optional<Income> existing = incomeRepository.findByUserAndMonthAndYear(user, dto.getMonth(), dto.getYear());

        Income income = existing.orElse(Income.builder().user(user).build());
        income.setSalary(dto.getSalary());
        income.setInvestment(dto.getInvestment());
        income.setMonth(dto.getMonth());
        income.setYear(dto.getYear());
        income.setNotes(dto.getNotes());
        return incomeRepository.save(income);
    }

    public List<Income> getAllIncome(String username) {
        User user = userService.getUserByUsername(username);
        return incomeRepository.findByUserOrderByYearDescMonthDesc(user);
    }

    public void deleteIncome(Long id, String username) {
        Income income = incomeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Income record not found: " + id));

        if (!income.getUser().getUsername().equals(username)) {
            throw new SecurityException("You do not own this income record");
        }
        incomeRepository.delete(income);
    }

    public Income getCurrentMonthIncome(String username) {
        User user = userService.getUserByUsername(username);
        LocalDate now = LocalDate.now();
        return incomeRepository.findByUserAndMonthAndYear(user, now.getMonthValue(), now.getYear())
                .orElse(null);
    }
}
