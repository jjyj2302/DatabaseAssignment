package com.event_management.event_management_system_backend.controller;

import com.event_management.event_management_system_backend.repositories.EventRepository;
import com.event_management.event_management_system_backend.services.KopisApiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/sync")
public class DataSyncController {

    private final KopisApiService kopisApiService;
    private final EventRepository eventRepository;

    /**
     * 수동으로 KOPIS 데이터 수집 트리거
     * POST /api/sync/kopis?days=30
     */
    @PostMapping("/kopis")
    public ResponseEntity<Map<String, Object>> syncKopisData(
            @RequestParam(defaultValue = "30") int days) {
        int count = kopisApiService.fetchAndSavePerformances(days);
        return ResponseEntity.ok(Map.of(
                "message", "KOPIS 데이터 동기화 완료",
                "savedCount", count,
                "daysAhead", days));
    }

    /**
     * 특정 기간의 KOPIS 데이터 수집 트리거
     * POST /api/sync/kopis/range?start=20250101&end=20251231
     */
    @PostMapping("/kopis/range")
    public ResponseEntity<Map<String, Object>> syncKopisDataRange(
            @RequestParam String start,
            @RequestParam String end) {
        int count = kopisApiService.fetchPerformancesByDateRange(start, end);
        return ResponseEntity.ok(Map.of(
                "message", "KOPIS 데이터 동기화 완료 (기간)",
                "savedCount", count,
                "startDate", start,
                "endDate", end));
    }

    /**
     * 모든 이벤트 데이터 삭제 후 재동기화
     * POST /api/sync/clear-and-resync?days=30
     */
    @PostMapping("/clear-and-resync")
    @Transactional
    public ResponseEntity<Map<String, Object>> clearAndResync(
            @RequestParam(defaultValue = "30") int days) {
        // 모든 이벤트 삭제
        eventRepository.deleteAll();
        // 새로 동기화
        int count = kopisApiService.fetchAndSavePerformances(days);
        return ResponseEntity.ok(Map.of(
                "message", "데이터 초기화 및 재동기화 완료",
                "savedCount", count,
                "daysAhead", days));
    }
}
