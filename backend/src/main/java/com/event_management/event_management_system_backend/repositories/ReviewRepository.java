package com.event_management.event_management_system_backend.repositories;

import com.event_management.event_management_system_backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    // 전체 리뷰 최신순 조회
    List<Review> findAllByOrderByCreatedAtDesc();

    List<Review> findByEventEventId(Long eventId);

    List<Review> findByUserUserId(Long userId);

    Optional<Review> findByUserUserIdAndEventEventId(Long userId, Long eventId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.event.eventId = :eventId")
    Double getAverageRatingByEventId(@Param("eventId") Long eventId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.event.eventId = :eventId")
    Long getReviewCountByEventId(@Param("eventId") Long eventId);
}
