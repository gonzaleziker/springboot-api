package com.iker.expensetracker.service;

import com.iker.expensetracker.dto.request.ExpenseRequest;
import com.iker.expensetracker.dto.response.ExpenseResponse;
import com.iker.expensetracker.dto.response.MonthlySummaryResponse;
import com.iker.expensetracker.exception.ResourceNotFoundException;
import com.iker.expensetracker.model.Category;
import com.iker.expensetracker.model.Expense;
import com.iker.expensetracker.model.User;
import com.iker.expensetracker.repository.CategoryRepository;
import com.iker.expensetracker.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;

    public ExpenseResponse createExpense(ExpenseRequest request, User user) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        // Verify category belongs to user or is a default category
        if (category.getUser() != null && !category.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Category not found");
        }

        Expense expense = Expense.builder()
                .amount(request.getAmount())
                .description(request.getDescription())
                .date(request.getDate())
                .category(category)
                .user(user)
                .build();

        expense = expenseRepository.save(expense);

        return mapToResponse(expense);
    }

    public ExpenseResponse getExpenseById(Long id, User user) {
        Expense expense = expenseRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));

        return mapToResponse(expense);
    }

    public List<ExpenseResponse> getAllExpenses(User user) {
        return expenseRepository.findByUser(user).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ExpenseResponse updateExpense(Long id, ExpenseRequest request, User user) {
        Expense expense = expenseRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setDate(request.getDate());
        expense.setCategory(category);

        expense = expenseRepository.save(expense);

        return mapToResponse(expense);
    }

    public void deleteExpense(Long id, User user) {
        Expense expense = expenseRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));

        expenseRepository.delete(expense);
    }

    public MonthlySummaryResponse getMonthlySummary(Integer year, Integer month, User user) {
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        // Get total amount
        BigDecimal totalAmount = expenseRepository.sumByUserAndDateBetween(user, startDate, endDate);

        // Get highest category
        List<Object[]> categorySums = expenseRepository.findCategorySumsByUserAndDateBetween(user, startDate, endDate);
        String highestCategory = "None";
        if (!categorySums.isEmpty()) {
            highestCategory = (String) categorySums.get(0)[0];
        }

        // Calculate average daily expense
        int daysInMonth = yearMonth.lengthOfMonth();
        BigDecimal averageDailyExpense = totalAmount.divide(
                BigDecimal.valueOf(daysInMonth),
                2,
                RoundingMode.HALF_UP
        );

        return MonthlySummaryResponse.builder()
                .totalAmount(totalAmount)
                .highestCategory(highestCategory)
                .averageDailyExpense(averageDailyExpense)
                .year(year)
                .month(month)
                .build();
    }

    private ExpenseResponse mapToResponse(Expense expense) {
        return ExpenseResponse.builder()
                .id(expense.getId())
                .amount(expense.getAmount())
                .description(expense.getDescription())
                .date(expense.getDate())
                .categoryId(expense.getCategory().getId())
                .categoryName(expense.getCategory().getName())
                .build();
    }
}
