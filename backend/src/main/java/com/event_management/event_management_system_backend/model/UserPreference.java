package com.event_management.event_management_system_backend.model;

import jakarta.persistence.*;
import org.hibernate.annotations.Check;

@Entity
@Table(name = "user_preferences")
@Check(constraints = "max_budget IS NULL OR min_budget IS NULL OR max_budget >= min_budget")
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "preference_id")
    private Long preferenceId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    private User user;

    @Column(name = "preferred_category", length = 100)
    private String preferredCategory;

    @Column(name = "preferred_region", length = 100)
    private String preferredRegion;

    @Column(name = "min_budget")
    private Integer minBudget = 0;

    @Column(name = "max_budget")
    private Integer maxBudget;

    public UserPreference() {
    }

    public UserPreference(User user, String preferredCategory, String preferredRegion, Integer minBudget, Integer maxBudget) {
        this.user = user;
        this.preferredCategory = preferredCategory;
        this.preferredRegion = preferredRegion;
        this.minBudget = minBudget;
        this.maxBudget = maxBudget;
    }

    // Getters and Setters
    public Long getPreferenceId() {
        return preferenceId;
    }

    public void setPreferenceId(Long preferenceId) {
        this.preferenceId = preferenceId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getPreferredCategory() {
        return preferredCategory;
    }

    public void setPreferredCategory(String preferredCategory) {
        this.preferredCategory = preferredCategory;
    }

    public String getPreferredRegion() {
        return preferredRegion;
    }

    public void setPreferredRegion(String preferredRegion) {
        this.preferredRegion = preferredRegion;
    }

    public Integer getMinBudget() {
        return minBudget;
    }

    public void setMinBudget(Integer minBudget) {
        this.minBudget = minBudget;
    }

    public Integer getMaxBudget() {
        return maxBudget;
    }

    public void setMaxBudget(Integer maxBudget) {
        this.maxBudget = maxBudget;
    }
}
