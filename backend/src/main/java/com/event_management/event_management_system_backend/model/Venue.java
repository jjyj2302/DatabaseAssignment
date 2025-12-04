package com.event_management.event_management_system_backend.model;

import jakarta.persistence.*;
import org.hibernate.annotations.Check;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "venues", uniqueConstraints = {
    @UniqueConstraint(columnNames = "address")
})
@Check(constraints = "capacity IS NULL OR capacity > 0")
public class Venue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "venue_id")
    private Long venueId;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 300, unique = true)
    private String address;

    @Column(nullable = false, length = 50)
    private String region;

    private Integer capacity;

    @OneToMany(mappedBy = "venue", fetch = FetchType.LAZY)
    private List<Event> events = new ArrayList<>();

    public Venue() {
    }

    public Venue(String name, String address, String region, Integer capacity) {
        this.name = name;
        this.address = address;
        this.region = region;
        this.capacity = capacity;
    }

    // Getters and Setters
    public Long getVenueId() {
        return venueId;
    }

    public void setVenueId(Long venueId) {
        this.venueId = venueId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public List<Event> getEvents() {
        return events;
    }

    public void setEvents(List<Event> events) {
        this.events = events;
    }
}
