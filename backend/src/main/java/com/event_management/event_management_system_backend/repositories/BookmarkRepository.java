package com.event_management.event_management_system_backend.repositories;

import com.event_management.event_management_system_backend.model.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {

    List<Bookmark> findByUserUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Bookmark> findByUserUserIdAndEventEventId(Long userId, Long eventId);

    boolean existsByUserUserIdAndEventEventId(Long userId, Long eventId);

    void deleteByUserUserIdAndEventEventId(Long userId, Long eventId);
}
