package com.event_management.event_management_system_backend.repositories;

import com.event_management.event_management_system_backend.model.Venue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VenueRepository extends JpaRepository<Venue, Long> {
    List<Venue> findByRegion(String region);
    Optional<Venue> findByName(String name);
}
