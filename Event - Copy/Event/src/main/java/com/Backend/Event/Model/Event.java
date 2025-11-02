package com.Backend.Event.Model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "events")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "category")
    private String category;

    @Column(name = "ticket_category")
    private String ticketCategory;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "event_date")
    private LocalDate date;

    @Column(name = "event_time")
    private String time;

    @Column(name = "location")
    private String location;

    @Column(name = "price")
    private Double price;

    @Column(name = "max_attendees")
    private Integer maxAttendees;

    @Column(name = "current_attendees")
    private Integer currentAttendees;

    @Column(name = "status")
    private String status;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "organizer")
    private String organizer;

    @Column(name = "venue")
    private String venue;

    @Column(name = "capacity")
    private String capacity;

    @Column(name = "features", columnDefinition = "TEXT")
    private String features; // JSON array stored as text, or comma-separated
}
