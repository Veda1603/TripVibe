
package com.tripvibe.backend.controller;

import com.tripvibe.backend.dto.ExpenseRequest;
import com.tripvibe.backend.dto.TripRequest;
import com.tripvibe.backend.entity.Expense;
import com.tripvibe.backend.entity.Trip;
import com.tripvibe.backend.entity.User;
import com.tripvibe.backend.repository.ExpenseRepository;
import com.tripvibe.backend.repository.TripRepository;
import com.tripvibe.backend.repository.UserRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class TripController {

    private final TripRepository tripRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<Trip> createTrip(
            @Valid @RequestBody TripRequest request,
            Authentication authentication) {

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new IllegalArgumentException(
                    "End date cannot be before start date");
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = Trip.builder()
                .user(user)
                .title(request.getTitle())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .status(request.getStatus() != null
                        ? request.getStatus() : "PLANNED")
                .build();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(tripRepository.save(trip));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Trip>> getMyTrips(
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(
                tripRepository.findByUserUserIdOrderByStartDateDesc(
                        user.getUserId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteTrip(
            @PathVariable Long id,
            Authentication authentication) {

        Trip trip = getOwnedTrip(id, authentication);

        tripRepository.delete(trip);

        return ResponseEntity.ok(
                Map.of("message", "Trip deleted successfully"));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Trip> updateTripStatus(@PathVariable Long id,
                                                 @RequestBody Map<String, String> payload,
                                                 Authentication authentication) {
        Trip trip = getOwnedTrip(id, authentication);
        String newStatus = payload.get("status");
        if (newStatus == null || newStatus.isBlank()) {
            throw new IllegalArgumentException("Status is required");
        }
        trip.setStatus(newStatus.toUpperCase());
        return ResponseEntity.ok(tripRepository.save(trip));
    }
    
    @GetMapping("/{id}/expenses")
    public ResponseEntity<List<Expense>> getTripExpenses(
            @PathVariable Long id,
            Authentication authentication) {

        getOwnedTrip(id, authentication);

        return ResponseEntity.ok(
                expenseRepository.findByTripTripIdOrderByExpenseDateDesc(id));
    }

    @PostMapping("/{id}/expenses")
    public ResponseEntity<Expense> addTripExpense(
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequest request,
            Authentication authentication) {

        Trip trip = getOwnedTrip(id, authentication);

        Expense expense = Expense.builder()
                .trip(trip)
                .category(request.getCategory())
                .amount(request.getAmount())
                .expenseDate(request.getExpenseDate())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(expenseRepository.save(expense));
    }

    @DeleteMapping("/expenses/{expenseId}")
    public ResponseEntity<Map<String, String>> deleteExpense(
            @PathVariable Long expenseId,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        if (!expense.getTrip().getUser().getUserId()
                .equals(user.getUserId())) {

            throw new SecurityException(
                    "Not authorized to delete this expense");
        }

        expenseRepository.delete(expense);

        return ResponseEntity.ok(
                Map.of("message", "Expense deleted"));
    }

    private Trip getOwnedTrip(
            Long tripId,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        if (!trip.getUser().getUserId().equals(user.getUserId())) {
            throw new SecurityException(
                    "You do not have access to this trip");
        }

        return trip;
    }
}
