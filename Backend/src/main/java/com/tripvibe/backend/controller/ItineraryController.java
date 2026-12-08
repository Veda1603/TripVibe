
package com.tripvibe.backend.controller;

import com.tripvibe.backend.dto.ItineraryRequest;
import com.tripvibe.backend.entity.Itinerary;
import com.tripvibe.backend.entity.Trip;
import com.tripvibe.backend.entity.User;
import com.tripvibe.backend.repository.ItineraryRepository;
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
@RequestMapping("/api/itineraries")
@RequiredArgsConstructor
public class ItineraryController {

    private final ItineraryRepository itineraryRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<Itinerary> addItinerary(
            @Valid @RequestBody ItineraryRequest request,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = tripRepository.findById(request.getTripId())
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        if (!trip.getUser().getUserId().equals(user.getUserId())) {
            throw new SecurityException(
                    "You do not have access to this trip");
        }

        Itinerary itinerary = Itinerary.builder()
                .trip(trip)
                .dayNumber(request.getDayNumber())
                .activity(request.getActivity())
                .location(request.getLocation())
                .notes(request.getNotes())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(itineraryRepository.save(itinerary));
    }

    @GetMapping("/trip/{tripId}")
    public ResponseEntity<List<Itinerary>> getTripItineraries(
            @PathVariable Long tripId,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        if (!trip.getUser().getUserId().equals(user.getUserId())) {
            throw new SecurityException(
                    "You do not have access to this trip");
        }

        return ResponseEntity.ok(
                itineraryRepository.findByTripTripIdOrderByDayNumberAsc(
                        tripId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteItinerary(
            @PathVariable Long id,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Itinerary itinerary = itineraryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Itinerary activity not found"));

        if (!itinerary.getTrip().getUser().getUserId()
                .equals(user.getUserId())) {

            throw new SecurityException(
                    "Not authorized to delete this activity");
        }

        itineraryRepository.delete(itinerary);

        return ResponseEntity.ok(
                Map.of("message", "Activity removed"));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Itinerary> updateItinerary(@PathVariable Long id,
                                                     @Valid @RequestBody ItineraryRequest request,
                                                     Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Itinerary itinerary = itineraryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Itinerary activity not found"));

        if (!itinerary.getTrip().getUser().getUserId().equals(user.getUserId())) {
            throw new SecurityException("Not authorized to edit this activity");
        }

        itinerary.setDayNumber(request.getDayNumber());
        itinerary.setActivity(request.getActivity());
        itinerary.setLocation(request.getLocation());
        itinerary.setNotes(request.getNotes());

        return ResponseEntity.ok(itineraryRepository.save(itinerary));
    }
}	
