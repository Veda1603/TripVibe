package com.tripvibe.backend.repository;

import com.tripvibe.backend.entity.Itinerary;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItineraryRepository extends JpaRepository<Itinerary, Long> {
    List<Itinerary> findByTripTripIdOrderByDayNumberAsc(Long tripId);
}