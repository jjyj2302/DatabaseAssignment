package com.event_management.event_management_system_backend.services;

import com.event_management.event_management_system_backend.Dto.EventDto;
import com.event_management.event_management_system_backend.exception.AppException;
import com.event_management.event_management_system_backend.model.Category;
import com.event_management.event_management_system_backend.model.Event;
import com.event_management.event_management_system_backend.model.UserPreference;
import com.event_management.event_management_system_backend.repositories.CategoryRepository;
import com.event_management.event_management_system_backend.repositories.EventRepository;
import com.event_management.event_management_system_backend.repositories.ReviewRepository;
import com.event_management.event_management_system_backend.repositories.UserPreferenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class RecommendationService {

    private final EventRepository eventRepository;
    private final UserPreferenceRepository userPreferenceRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;

    /**
     * 1. 선호도 기반 추천
     * 사용자의 선호 카테고리, 지역, 예산을 기반으로 필터링
     */
    public List<EventDto> getPreferenceBasedRecommendations(Long userId) {
        UserPreference pref = userPreferenceRepository.findByUserUserId(userId)
                .orElseThrow(() -> new AppException("Please set your preferences first", HttpStatus.NOT_FOUND));

        Long categoryId = null;
        if (pref.getPreferredCategory() != null) {
            categoryId = categoryRepository.findByName(pref.getPreferredCategory())
                    .map(Category::getCategoryId)
                    .orElse(null);
        }

        List<Event> events = eventRepository.findByFilters(
                categoryId,
                pref.getPreferredRegion(),
                pref.getMinBudget(),
                pref.getMaxBudget(),
                LocalDate.now()
        );

        return events.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    /**
     * 2. 평점 기반 인기 추천
     * 평균 평점이 높은 이벤트 순으로 정렬
     */
    public List<EventDto> getTopRatedEvents(int limit) {
        List<Event> allEvents = eventRepository.findByStartDateAfter(LocalDate.now());

        return allEvents.stream()
                .map(this::toDto)
                .sorted(Comparator.comparing(
                        EventDto::getAverageRating,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .limit(limit)
                .collect(Collectors.toList());
    }

    /**
     * 3. 복합 추천 (선호도 + 평점)
     * 선호도로 필터링 후 평점순으로 정렬
     */
    public List<EventDto> getPersonalizedRecommendations(Long userId, int limit) {
        UserPreference pref = userPreferenceRepository.findByUserUserId(userId)
                .orElse(null);

        List<Event> events;

        if (pref != null) {
            Long categoryId = null;
            if (pref.getPreferredCategory() != null) {
                categoryId = categoryRepository.findByName(pref.getPreferredCategory())
                        .map(Category::getCategoryId)
                        .orElse(null);
            }

            events = eventRepository.findByFilters(
                    categoryId,
                    pref.getPreferredRegion(),
                    pref.getMinBudget(),
                    pref.getMaxBudget(),
                    LocalDate.now()
            );
        } else {
            // 선호도가 없으면 모든 이벤트에서 추천
            events = eventRepository.findByStartDateAfter(LocalDate.now());
        }

        return events.stream()
                .map(this::toDto)
                .sorted(Comparator.comparing(
                        EventDto::getAverageRating,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .limit(limit)
                .collect(Collectors.toList());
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
                .build();
    }
}
