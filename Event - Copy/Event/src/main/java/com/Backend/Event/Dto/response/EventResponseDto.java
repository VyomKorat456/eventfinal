package com.Backend.Event.Dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EventResponseDto {
    private Long id;
    private String name;
    private String category;
    private String ticketCategory;
    private String imageUrl;
    private String date;
    private String time;
    private String location;
    private Double price;
    private Integer maxAttendees;
    private Integer currentAttendees;
    private String status;
    private String description;
    private String organizer;
    private String venue;
    private String capacity;
    private String features;
}
