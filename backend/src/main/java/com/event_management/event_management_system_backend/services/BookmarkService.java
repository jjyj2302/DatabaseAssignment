package com.event_management.event_management_system_backend.services;

import com.event_management.event_management_system_backend.Dto.EventDto;
import com.event_management.event_management_system_backend.exception.AppException;
import com.event_management.event_management_system_backend.model.Bookmark;
import com.event_management.event_management_system_backend.model.Event;
import com.event_management.event_management_system_backend.model.User;
import com.event_management.event_management_system_backend.repositories.BookmarkRepository;
import com.event_management.event_management_system_backend.repositories.EventRepository;
import com.event_management.event_management_system_backend.repositories.ReviewRepository;
import com.event_management.event_management_system_backend.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final ReviewRepository reviewRepository;

    public List<EventDto> getMyBookmarks(Long userId) {
        return bookmarkRepository.findByUserUserIdOrderByCreatedAtDesc(userId).stream()
                .map(bookmark -> toDto(bookmark.getEvent()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void addBookmark(Long userId, Long eventId) {
        if (bookmarkRepository.existsByUserUserIdAndEventEventId(userId, eventId)) {
            throw new AppException("Already bookmarked", HttpStatus.BAD_REQUEST);
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new AppException("Event not found", HttpStatus.NOT_FOUND));

        bookmarkRepository.save(new Bookmark(user, event));
    }

    @Transactional
    public void removeBookmark(Long userId, Long eventId) {
        bookmarkRepository.deleteByUserUserIdAndEventEventId(userId, eventId);
    }

    public boolean isBookmarked(Long userId, Long eventId) {
        return bookmarkRepository.existsByUserUserIdAndEventEventId(userId, eventId);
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
