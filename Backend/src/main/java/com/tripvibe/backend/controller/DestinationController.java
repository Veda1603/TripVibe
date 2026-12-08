package com.tripvibe.backend.controller;

import com.tripvibe.backend.entity.Destination;
import com.tripvibe.backend.repository.DestinationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/destinations")
@RequiredArgsConstructor
public class DestinationController {

    private final DestinationRepository destinationRepository;

    @GetMapping
    public ResponseEntity<List<Destination>> getDestinations(@RequestParam(required = false) String search) {
        if (search != null && !search.trim().isEmpty()) {
            String query = search.trim();
            return ResponseEntity.ok(
                    destinationRepository.findByNameContainingIgnoreCaseOrCountryContainingIgnoreCase(query, query)
            );
        }
        return ResponseEntity.ok(destinationRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Destination> getDestinationById(@PathVariable Long id) {
        Destination destination = destinationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Destination not found"));
        return ResponseEntity.ok(destination);
    }
}