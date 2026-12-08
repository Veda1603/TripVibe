package com.tripvibe.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ItineraryRequest {
    @NotNull(message = "Trip ID is required")
    private Long tripId;

    @NotNull(message = "Day number is required")
    @Min(value = 1, message = "Day number must be at least 1")
    private Integer dayNumber;

    @NotBlank(message = "Activity is required")
    private String activity;

    private String location;
    private String notes;
}