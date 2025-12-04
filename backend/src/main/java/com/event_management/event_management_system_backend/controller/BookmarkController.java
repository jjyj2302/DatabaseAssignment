package com.event_management.event_management_system_backend.controller;

import com.event_management.event_management_system_backend.Dto.EventDto;
import com.event_management.event_management_system_backend.Dto.UserDto;
import com.event_management.event_management_system_backend.services.BookmarkService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

    private final BookmarkService bookmarkService;

    /**
     * 내 북마크 목록 조회
     */
    @GetMapping
    public ResponseEntity<List<EventDto>> getMyBookmarks(Authentication authentication) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        return ResponseEntity.ok(bookmarkService.getMyBookmarks(userDto.getUserId()));
    }

    /**
     * 북마크 추가
     */
    @PostMapping("/{eventId}")
    public ResponseEntity<Map<String, String>> addBookmark(
            Authentication authentication,
            @PathVariable Long eventId) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        bookmarkService.addBookmark(userDto.getUserId(), eventId);
        return ResponseEntity.ok(Map.of("message", "Bookmark added"));
    }

    /**
     * 북마크 삭제
     */
    @DeleteMapping("/{eventId}")
    public ResponseEntity<Map<String, String>> removeBookmark(
            Authentication authentication,
            @PathVariable Long eventId) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        bookmarkService.removeBookmark(userDto.getUserId(), eventId);
        return ResponseEntity.ok(Map.of("message", "Bookmark removed"));
    }

    /**
     * 북마크 여부 확인
     */
    @GetMapping("/{eventId}/check")
    public ResponseEntity<Map<String, Boolean>> isBookmarked(
            Authentication authentication,
            @PathVariable Long eventId) {
        UserDto userDto = (UserDto) authentication.getPrincipal();
        boolean isBookmarked = bookmarkService.isBookmarked(userDto.getUserId(), eventId);
        return ResponseEntity.ok(Map.of("bookmarked", isBookmarked));
    }
}
