package com.iker.expensetracker.service;

import com.iker.expensetracker.exception.BadRequestException;
import com.iker.expensetracker.exception.ResourceNotFoundException;
import com.iker.expensetracker.model.Category;
import com.iker.expensetracker.model.User;
import com.iker.expensetracker.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<Category> getCategories(User user) {
        return categoryRepository.findByUserOrUserIsNull(user);
    }

    public Category createCategory(String name, User user) {
        if (categoryRepository.existsByNameAndUser(name, user)) {
            throw new BadRequestException("Category already exists");
        }

        Category category = Category.builder()
                .name(name)
                .user(user)
                .build();

        return categoryRepository.save(category);
    }

    public void deleteCategory(Long id, User user) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        // Only allow deletion of user's own categories
        if (category.getUser() == null || !category.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Cannot delete default or other user's category");
        }

        categoryRepository.delete(category);
    }

    public Category getCategoryById(Long id, User user) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }
}
