package com.event_management.event_management_system_backend.Dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class UserPreferenceDto {
    private Long preferenceId;
    private Long userId;
    private String preferredCategory;
    private String preferredRegion;
    private Integer minBudget;
    private Integer maxBudget;
}
