package com.iker.expensetracker.util;

import com.iker.expensetracker.dto.response.ExpenseResponse;
import com.iker.expensetracker.model.Expense;

public class MapperUtil {

    private MapperUtil() {
        // Private constructor to prevent instantiation
    }

    public static ExpenseResponse toExpenseResponse(Expense expense) {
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
