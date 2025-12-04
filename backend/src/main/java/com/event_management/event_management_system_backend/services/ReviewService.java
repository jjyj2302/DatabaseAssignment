package com.event_management.event_management_system_backend.services;

import com.event_management.event_management_system_backend.Dto.ReviewDto;
import com.event_management.event_management_system_backend.exception.AppException;
import com.event_management.event_management_system_backend.model.Event;
import com.event_management.event_management_system_backend.model.Review;
import com.event_management.event_management_system_backend.model.User;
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
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;

    public List<ReviewDto> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<ReviewDto> getReviewsByEvent(Long eventId) {
        return reviewRepository.findByEventEventId(eventId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<ReviewDto> getReviewsByUser(Long userId) {
        return reviewRepository.findByUserUserId(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReviewDto createReview(Long userId, Long eventId, ReviewDto dto) {
        // Check if user already reviewed this event
        if (reviewRepository.findByUserUserIdAndEventEventId(userId, eventId).isPresent()) {
            throw new AppException("You have already reviewed this event", HttpStatus.BAD_REQUEST);
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new AppException("Event not found", HttpStatus.NOT_FOUND));

        // Validate rating
        if (dto.getRating() < 1 || dto.getRating() > 5) {
            throw new AppException("Rating must be between 1 and 5", HttpStatus.BAD_REQUEST);
        }

        Review review = new Review(user, event, dto.getRating(), dto.getComment());
        Review saved = reviewRepository.save(review);
        return toDto(saved);
    }

    @Transactional
    public ReviewDto updateReview(Long reviewId, Long userId, ReviewDto dto) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException("Review not found", HttpStatus.NOT_FOUND));

        // Check ownership
        if (!review.getUser().getUserId().equals(userId)) {
            throw new AppException("You can only update your own review", HttpStatus.FORBIDDEN);
        }

        if (dto.getRating() != null) {
            if (dto.getRating() < 1 || dto.getRating() > 5) {
                throw new AppException("Rating must be between 1 and 5", HttpStatus.BAD_REQUEST);
            }
            review.setRating(dto.getRating());
        }

        if (dto.getComment() != null) {
            review.setComment(dto.getComment());
        }

        Review saved = reviewRepository.save(review);
        return toDto(saved);
    }

    @Transactional
    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException("Review not found", HttpStatus.NOT_FOUND));

        // Check ownership
        if (!review.getUser().getUserId().equals(userId)) {
            throw new AppException("You can only delete your own review", HttpStatus.FORBIDDEN);
        }

        reviewRepository.delete(review);
    }

    public Double getAverageRating(Long eventId) {
        return reviewRepository.getAverageRatingByEventId(eventId);
    }

    private ReviewDto toDto(Review review) {
        return ReviewDto.builder()
                .reviewId(review.getReviewId())
                .userId(review.getUser().getUserId())
                .userName(review.getUser().getName())
                .eventId(review.getEvent().getEventId())
                .eventTitle(review.getEvent().getTitle())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
