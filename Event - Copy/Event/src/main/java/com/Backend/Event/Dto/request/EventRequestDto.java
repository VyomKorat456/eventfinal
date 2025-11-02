package com.Backend.Event.Dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EventRequestDto {
    private String name;
    private String category;
    private String ticketCategory;
    private String imageUrl;
    private String date; // ISO yyyy-MM-dd
    private String time;
    private String location;
    private Double price;
    private Integer maxAttendees;
    private String status;
    private String description;
    private String organizer;
    private String venue;
    private String capacity;
    private String features;
}
