package com.event_management.event_management_system_backend.controller;

import com.event_management.event_management_system_backend.Dto.ReviewDto;
import com.event_management.event_management_system_backend.Dto.UserDto;
import com.event_management.event_management_system_backend.services.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api")
public class ReviewController {

    private final ReviewService reviewService;

    // 전체 리뷰 조회 (커뮤니티 페이지용)
    @GetMapping("/reviews")
    public ResponseEntity<List<ReviewDto>> getAllReviews() {
        return ResponseEntity.ok(reviewService.getAllReviews());
    }

    @GetMapping("/events/{eventId}/reviews")
    public ResponseEntity<List<ReviewDto>> getReviewsByEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(reviewService.getReviewsByEvent(eventId));
    }

    @PostMapping("/events/{eventId}/reviews")
    public ResponseEntity<ReviewDto> createReview(
            @PathVariable Long eventId,
            @RequestBody ReviewDto reviewDto,
            Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        ReviewDto created = reviewService.createReview(userDto.getUserId(), eventId, reviewDto);
        return ResponseEntity.created(URI.create("/api/reviews/" + created.getReviewId())).body(created);
    }

    @GetMapping("/users/me/reviews")
    public ResponseEntity<List<ReviewDto>> getMyReviews(Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(reviewService.getReviewsByUser(userDto.getUserId()));
    }

    @PutMapping("/reviews/{reviewId}")
    public ResponseEntity<ReviewDto> updateReview(
            @PathVariable Long reviewId,
            @RequestBody ReviewDto reviewDto,
            Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(reviewService.updateReview(reviewId, userDto.getUserId(), reviewDto));
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<Void> deleteReview(
            @PathVariable Long reviewId,
            Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        reviewService.deleteReview(reviewId, userDto.getUserId());
        return ResponseEntity.noContent().build();
    }
}
