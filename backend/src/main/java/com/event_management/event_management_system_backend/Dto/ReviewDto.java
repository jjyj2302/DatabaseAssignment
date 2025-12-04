package com.event_management.event_management_system_backend.Dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ReviewDto {
    private Long reviewId;
    private Long userId;
    private String userName;
    private Long eventId;
    private String eventTitle;
    private Integer rating;
    private String comment;
    private String content; // 프론트엔드 호환용 (comment와 동일)
    private LocalDateTime createdAt;

    // content가 들어오면 comment로 사용
    public String getComment() {
        return comment != null ? comment : content;
    }
}
