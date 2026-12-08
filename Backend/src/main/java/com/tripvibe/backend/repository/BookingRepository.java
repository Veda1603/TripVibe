package com.tripvibe.backend.repository;

import com.tripvibe.backend.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserUserIdOrderByCheckInDesc(Long userId);
}