package com.Backend.Event.Service;

import com.Backend.Event.Dto.request.EventRequestDto;
import com.Backend.Event.Dto.response.EventResponseDto;

import java.util.List;

public interface EventService {
    List<EventResponseDto> getAllEvents();
    EventResponseDto getEventById(Long id);
    EventResponseDto createEvent(EventRequestDto dto);
    EventResponseDto updateEvent(Long id, EventRequestDto dto);
    void deleteEvent(Long id);
}
