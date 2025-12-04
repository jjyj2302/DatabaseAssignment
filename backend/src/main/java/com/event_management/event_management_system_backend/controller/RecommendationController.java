package com.event_management.event_management_system_backend.controller;

import com.event_management.event_management_system_backend.Dto.EventDto;
import com.event_management.event_management_system_backend.Dto.UserDto;
import com.event_management.event_management_system_backend.services.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    /**
     * 사용자 선호도 기반 추천
     */
    @GetMapping("/preference")
    public ResponseEntity<List<EventDto>> getPreferenceBasedRecommendations(Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(recommendationService.getPreferenceBasedRecommendations(userDto.getUserId()));
    }

    /**
     * 평점 기반 인기 추천 (로그인 불필요)
     */
    @GetMapping("/top")
    public ResponseEntity<List<EventDto>> getTopRatedEvents(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(recommendationService.getTopRatedEvents(limit));
    }

    /**
     * 복합 추천 (선호도 + 평점)
     */
    @GetMapping("/personalized")
    public ResponseEntity<List<EventDto>> getPersonalizedRecommendations(
            Authentication authentication,
            @RequestParam(defaultValue = "10") int limit) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(recommendationService.getPersonalizedRecommendations(userDto.getUserId(), limit));
    }
}
