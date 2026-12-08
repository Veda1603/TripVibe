
package com.tripvibe.backend.controller;

import com.tripvibe.backend.dto.ReviewRequest;
import com.tripvibe.backend.entity.Hotel;
import com.tripvibe.backend.entity.Review;
import com.tripvibe.backend.entity.User;
import com.tripvibe.backend.repository.HotelRepository;
import com.tripvibe.backend.repository.ReviewRepository;
import com.tripvibe.backend.repository.UserRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final HotelRepository hotelRepository;
    private final UserRepository userRepository;

    @GetMapping("/hotel/{hotelId}")
    public ResponseEntity<List<Map<String, Object>>> getReviewsByHotel(
            @PathVariable Long hotelId) {

        List<Review> reviews =
                reviewRepository.findByHotelHotelIdOrderByCreatedAtDesc(hotelId);

        List<Map<String, Object>> response = reviews.stream()
                .map(r -> Map.<String, Object>of(
                        "reviewId", r.getReviewId(),
                        "userName", r.getUser().getName(),
                        "rating", r.getRating(),
                        "comment", r.getComment() != null ? r.getComment() : "",
                        "createdAt", r.getCreatedAt().toString()
                ))
                .toList();

        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> addReview(
            @Valid @RequestBody ReviewRequest request,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Hotel hotel = hotelRepository.findById(request.getHotelId())
                .orElseThrow(() -> new RuntimeException("Hotel not found"));

        Review review = Review.builder()
                .user(user)
                .hotel(hotel)
                .rating(request.getRating())
                .comment(request.getComment())
                .createdAt(LocalDateTime.now())
                .build();

        Review saved = reviewRepository.save(review);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "reviewId", saved.getReviewId(),
                "userName", user.getName(),
                "rating", saved.getRating(),
                "comment", saved.getComment() != null ? saved.getComment() : "",
                "createdAt", saved.getCreatedAt().toString()
        ));
    }
}
