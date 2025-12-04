package com.event_management.event_management_system_backend.services;

import com.event_management.event_management_system_backend.Dto.VenueDto;
import com.event_management.event_management_system_backend.exception.AppException;
import com.event_management.event_management_system_backend.model.Venue;
import com.event_management.event_management_system_backend.repositories.VenueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class VenueService {

    private final VenueRepository venueRepository;

    public List<VenueDto> getAllVenues() {
        return venueRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<VenueDto> getVenuesByRegion(String region) {
        return venueRepository.findByRegion(region).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public VenueDto getVenueById(Long id) {
        Venue venue = venueRepository.findById(id)
                .orElseThrow(() -> new AppException("Venue not found", HttpStatus.NOT_FOUND));
        return toDto(venue);
    }

    public VenueDto createVenue(VenueDto dto) {
        Venue venue = new Venue(dto.getName(), dto.getAddress(), dto.getRegion(), dto.getCapacity());
        Venue saved = venueRepository.save(venue);
        return toDto(saved);
    }

    private VenueDto toDto(Venue venue) {
        return VenueDto.builder()
                .venueId(venue.getVenueId())
                .name(venue.getName())
                .address(venue.getAddress())
                .region(venue.getRegion())
                .capacity(venue.getCapacity())
                .build();
    }
}
