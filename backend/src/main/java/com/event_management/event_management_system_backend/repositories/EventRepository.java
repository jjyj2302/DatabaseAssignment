package com.event_management.event_management_system_backend.repositories;

import com.event_management.event_management_system_backend.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByCategoryCategoryId(Long categoryId);

    List<Event> findByVenueRegion(String region);

    List<Event> findByPriceBetween(Integer minPrice, Integer maxPrice);

    List<Event> findByStartDateAfter(LocalDate date);

    boolean existsByTitleAndStartDate(String title, LocalDate startDate);

    @Query("SELECT e FROM Event e LEFT JOIN e.venue v WHERE " +
           "(:categoryId IS NULL OR e.category.categoryId = :categoryId) AND " +
           "(:region IS NULL OR v.region LIKE CONCAT(:region, '%')) AND " +
           "(:minPrice IS NULL OR e.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR e.price <= :maxPrice) AND " +
           "(e.endDate IS NULL OR e.endDate >= :currentDate) " +
           "ORDER BY e.startDate ASC")
    List<Event> findByFilters(
        @Param("categoryId") Long categoryId,
        @Param("region") String region,
        @Param("minPrice") Integer minPrice,
        @Param("maxPrice") Integer maxPrice,
        @Param("currentDate") LocalDate currentDate
    );
}
