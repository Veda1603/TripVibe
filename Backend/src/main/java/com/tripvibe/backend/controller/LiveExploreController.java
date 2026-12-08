package com.tripvibe.backend.controller;

import com.tripvibe.backend.service.LiveTravelService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;

@RestController
@RequestMapping("/api/live")
public class LiveExploreController {

    private final LiveTravelService liveTravelService;

    public LiveExploreController(LiveTravelService liveTravelService) {
        this.liveTravelService = liveTravelService;
    }

    @GetMapping("/explore")
    public ResponseEntity<?> exploreLiveIndianCity(@RequestParam String query) {
        if (query == null || query.trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter an Indian city or destination name");
        }
        return ResponseEntity.ok(liveTravelService.searchAndSyncIndianDestination(query));
    }

    @GetMapping("/suggest")
    public ResponseEntity<?> suggestIndianPlaces(@RequestParam String q) {
        if (q == null || q.trim().length() < 2) {
            return ResponseEntity.ok(Collections.emptyList());
        }
        return ResponseEntity.ok(liveTravelService.autocompleteIndianPlaces(q));
    }

    @GetMapping("/states")
    public ResponseEntity<?> getIndianStates() {
        return ResponseEntity.ok(liveTravelService.fetchAllIndianStates());
    }

    @GetMapping("/cities")
    public ResponseEntity<?> getCitiesInIndianState(@RequestParam String state) {
        if (state == null || state.trim().isEmpty()) {
            throw new IllegalArgumentException("Indian state name is required");
        }
        return ResponseEntity.ok(liveTravelService.fetchCitiesInIndianState(state));
    }

    @GetMapping("/places-in")
    public ResponseEntity<?> discoverByIndianRegion(@RequestParam String region) {
        if (region == null || region.trim().isEmpty()) {
            throw new IllegalArgumentException("Indian state or region name is required");
        }
        return ResponseEntity.ok(liveTravelService.discoverPlacesInIndianRegion(region));
    }
}