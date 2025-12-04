package com.event_management.event_management_system_backend.controller;

import com.event_management.event_management_system_backend.Dto.VenueDto;
import com.event_management.event_management_system_backend.services.VenueService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/venues")
public class VenueController {

    private final VenueService venueService;

    @GetMapping
    public ResponseEntity<List<VenueDto>> getAllVenues(@RequestParam(required = false) String region) {
        if (region != null) {
            return ResponseEntity.ok(venueService.getVenuesByRegion(region));
        }
        return ResponseEntity.ok(venueService.getAllVenues());
    }

    @GetMapping("/{id}")
    public ResponseEntity<VenueDto> getVenueById(@PathVariable Long id) {
        return ResponseEntity.ok(venueService.getVenueById(id));
    }

    @PostMapping
    public ResponseEntity<VenueDto> createVenue(@RequestBody VenueDto venueDto) {
        VenueDto created = venueService.createVenue(venueDto);
        return ResponseEntity.created(URI.create("/api/venues/" + created.getVenueId())).body(created);
    }
}
