package com.event_management.event_management_system_backend.services;

import com.event_management.event_management_system_backend.Dto.EventDto;
import com.event_management.event_management_system_backend.exception.AppException;
import com.event_management.event_management_system_backend.model.Category;
import com.event_management.event_management_system_backend.model.Event;
import com.event_management.event_management_system_backend.model.Venue;
import com.event_management.event_management_system_backend.repositories.CategoryRepository;
import com.event_management.event_management_system_backend.repositories.EventRepository;
import com.event_management.event_management_system_backend.repositories.ReviewRepository;
import com.event_management.event_management_system_backend.repositories.VenueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class EventService {

    private final EventRepository eventRepository;
    private final CategoryRepository categoryRepository;
    private final VenueRepository venueRepository;
    private final ReviewRepository reviewRepository;

    public List<EventDto> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public EventDto getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new AppException("Event not found", HttpStatus.NOT_FOUND));
        return toDto(event);
    }

    public List<EventDto> getEventsByCategory(Long categoryId) {
        return eventRepository.findByCategoryCategoryId(categoryId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<EventDto> getEventsByRegion(String region) {
        return eventRepository.findByVenueRegion(region).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<EventDto> getEventsByFilters(Long categoryId, String region, Integer minPrice, Integer maxPrice) {
        return eventRepository.findByFilters(categoryId, region, minPrice, maxPrice, LocalDate.now()).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public EventDto createEvent(EventDto dto) {
        Category category = null;
        if (dto.getCategoryId() != null) {
            category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new AppException("Category not found", HttpStatus.BAD_REQUEST));
        }

        Venue venue = null;
        if (dto.getVenueId() != null) {
            venue = venueRepository.findById(dto.getVenueId())
                    .orElseThrow(() -> new AppException("Venue not found", HttpStatus.BAD_REQUEST));
        }

        Event event = new Event();
        event.setTitle(dto.getTitle());
        event.setDescription(dto.getDescription());
        event.setStartDate(dto.getStartDate());
        event.setEndDate(dto.getEndDate());
        event.setCategory(category);
        event.setVenue(venue);
        event.setPrice(dto.getPrice() != null ? dto.getPrice() : 0);
        event.setPosterUrl(dto.getPosterUrl());

        Event saved = eventRepository.save(event);
        return toDto(saved);
    }

    @Transactional
    public EventDto updateEvent(Long id, EventDto dto) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new AppException("Event not found", HttpStatus.NOT_FOUND));

        if (dto.getTitle() != null) event.setTitle(dto.getTitle());
        if (dto.getDescription() != null) event.setDescription(dto.getDescription());
        if (dto.getStartDate() != null) event.setStartDate(dto.getStartDate());
        if (dto.getEndDate() != null) event.setEndDate(dto.getEndDate());
        if (dto.getPrice() != null) event.setPrice(dto.getPrice());
        if (dto.getPosterUrl() != null) event.setPosterUrl(dto.getPosterUrl());

        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new AppException("Category not found", HttpStatus.BAD_REQUEST));
            event.setCategory(category);
        }

        if (dto.getVenueId() != null) {
            Venue venue = venueRepository.findById(dto.getVenueId())
                    .orElseThrow(() -> new AppException("Venue not found", HttpStatus.BAD_REQUEST));
            event.setVenue(venue);
        }

        Event saved = eventRepository.save(event);
        return toDto(saved);
    }

    @Transactional
    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new AppException("Event not found", HttpStatus.NOT_FOUND);
        }
        eventRepository.deleteById(id);
    }

    private EventDto toDto(Event event) {
        Double avgRating = reviewRepository.getAverageRatingByEventId(event.getEventId());
        Long reviewCount = reviewRepository.getReviewCountByEventId(event.getEventId());

        return EventDto.builder()
                .eventId(event.getEventId())
                .title(event.getTitle())
                .description(event.getDescription())
                .startDate(event.getStartDate())
                .endDate(event.getEndDate())
                .venueId(event.getVenue() != null ? event.getVenue().getVenueId() : null)
                .venueName(event.getVenue() != null ? event.getVenue().getName() : null)
                .venueRegion(event.getVenue() != null ? event.getVenue().getRegion() : null)
                .categoryId(event.getCategory() != null ? event.getCategory().getCategoryId() : null)
                .categoryName(event.getCategory() != null ? event.getCategory().getName() : null)
                .price(event.getPrice())
                .posterUrl(event.getPosterUrl())
                .averageRating(avgRating)
                .reviewCount(reviewCount != null ? reviewCount : 0L)
                // 추가 상세 정보
                .runtime(event.getRuntime())
                .ageLimit(event.getAgeLimit())
                .castInfo(event.getCastInfo())
                .crewInfo(event.getCrewInfo())
                .priceInfo(event.getPriceInfo())
                .showTime(event.getShowTime())
                .build();
    }
}
