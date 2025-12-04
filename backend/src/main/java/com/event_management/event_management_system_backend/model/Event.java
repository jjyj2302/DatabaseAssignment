package com.event_management.event_management_system_backend.model;

import jakarta.persistence.*;
import org.hibernate.annotations.Check;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "events", indexes = {
    @Index(name = "idx_event_start_date", columnList = "start_date"),
    @Index(name = "idx_event_category", columnList = "category_id"),
    @Index(name = "idx_event_venue", columnList = "venue_id"),
    @Index(name = "idx_event_end_date", columnList = "end_date")
})
@Check(constraints = "end_date IS NULL OR start_date IS NULL OR end_date >= start_date")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "event_id")
    private Long eventId;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "venue_id", foreignKey = @ForeignKey(name = "fk_event_venue"))
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private Venue venue;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", foreignKey = @ForeignKey(name = "fk_event_category"))
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private Category category;

    @Column(columnDefinition = "INT DEFAULT 0")
    private Integer price = 0;

    @Column(name = "poster_url", length = 500)
    private String posterUrl;

    // 추가 상세 정보
    @Column(name = "runtime")
    private String runtime;  // 공연 런타임

    @Column(name = "age_limit")
    private String ageLimit;  // 관람 연령

    @Column(name = "cast_info", columnDefinition = "TEXT")
    private String castInfo;  // 출연진

    @Column(name = "crew_info", columnDefinition = "TEXT")
    private String crewInfo;  // 제작진

    @Column(name = "price_info", columnDefinition = "TEXT")
    private String priceInfo;  // 티켓 가격 정보

    @Column(name = "show_time", columnDefinition = "TEXT")
    private String showTime;  // 공연 시간

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Review> reviews = new ArrayList<>();

    public Event() {
    }

    public Event(String title, String description, LocalDate startDate, LocalDate endDate,
                 Venue venue, Category category, Integer price, String posterUrl) {
        this.title = title;
        this.description = description;
        this.startDate = startDate;
        this.endDate = endDate;
        this.venue = venue;
        this.category = category;
        this.price = price;
        this.posterUrl = posterUrl;
    }

    // Getters and Setters
    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public Venue getVenue() {
        return venue;
    }

    public void setVenue(Venue venue) {
        this.venue = venue;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public Integer getPrice() {
        return price;
    }

    public void setPrice(Integer price) {
        this.price = price;
    }

    public String getPosterUrl() {
        return posterUrl;
    }

    public void setPosterUrl(String posterUrl) {
        this.posterUrl = posterUrl;
    }

    public List<Review> getReviews() {
        return reviews;
    }

    public void setReviews(List<Review> reviews) {
        this.reviews = reviews;
    }

    public String getRuntime() {
        return runtime;
    }

    public void setRuntime(String runtime) {
        this.runtime = runtime;
    }

    public String getAgeLimit() {
        return ageLimit;
    }

    public void setAgeLimit(String ageLimit) {
        this.ageLimit = ageLimit;
    }

    public String getCastInfo() {
        return castInfo;
    }

    public void setCastInfo(String castInfo) {
        this.castInfo = castInfo;
    }

    public String getCrewInfo() {
        return crewInfo;
    }

    public void setCrewInfo(String crewInfo) {
        this.crewInfo = crewInfo;
    }

    public String getPriceInfo() {
        return priceInfo;
    }

    public void setPriceInfo(String priceInfo) {
        this.priceInfo = priceInfo;
    }

    public String getShowTime() {
        return showTime;
    }

    public void setShowTime(String showTime) {
        this.showTime = showTime;
    }
}
