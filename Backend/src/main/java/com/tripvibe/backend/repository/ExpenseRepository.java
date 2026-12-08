package com.tripvibe.backend.repository;

import com.tripvibe.backend.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByTripTripIdOrderByExpenseDateDesc(Long tripId);
}