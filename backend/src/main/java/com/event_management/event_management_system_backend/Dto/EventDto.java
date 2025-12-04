package com.event_management.event_management_system_backend.Dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class EventDto {
    private Long eventId;
    private String title;
    private String description;
    private LocalDate startDate;
    private LocalDate endDate;
    private Long venueId;
    private String venueName;
    private String venueRegion;
    private Long categoryId;
    private String categoryName;
    private Integer price;
    private String posterUrl;
    private Double averageRating;
    private Long reviewCount;

    // 추가 상세 정보
    private String runtime;
    private String ageLimit;
    private String castInfo;
    private String crewInfo;
    private String priceInfo;
    private String showTime;
}
