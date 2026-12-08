package com.tripvibe.backend.repository;

import com.tripvibe.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByHotelHotelIdOrderByCreatedAtDesc(Long hotelId);
}