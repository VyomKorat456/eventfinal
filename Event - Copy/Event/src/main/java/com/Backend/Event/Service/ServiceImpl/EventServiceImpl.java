package com.Backend.Event.Service.ServiceImpl;

import com.Backend.Event.Dto.request.EventRequestDto;
import com.Backend.Event.Dto.response.EventResponseDto;
import com.Backend.Event.Model.Event;
import com.Backend.Event.Repository.EventRepository;
import com.Backend.Event.Service.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;

    @Override
    public List<EventResponseDto> getAllEvents() {
        return eventRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public EventResponseDto getEventById(Long id) {
        Event e = eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
        return mapToDto(e);
    }

    @Override
    public EventResponseDto createEvent(EventRequestDto dto) {
        Event e = new Event();
        e.setName(dto.getName());
        e.setCategory(dto.getCategory());
        e.setTicketCategory(dto.getTicketCategory());
        e.setImageUrl(dto.getImageUrl());
        if (dto.getDate() != null && !dto.getDate().isEmpty()) {
            e.setDate(LocalDate.parse(dto.getDate()));
        }
        e.setTime(dto.getTime());
        e.setLocation(dto.getLocation());
        e.setPrice(dto.getPrice());
        e.setMaxAttendees(dto.getMaxAttendees());
        e.setCurrentAttendees(0);
        e.setStatus(dto.getStatus());
        e.setDescription(dto.getDescription());
        e.setOrganizer(dto.getOrganizer());
        e.setVenue(dto.getVenue());
        e.setCapacity(dto.getCapacity());
        e.setFeatures(dto.getFeatures());

        Event saved = eventRepository.save(e);
        return mapToDto(saved);
    }

    @Override
    public EventResponseDto updateEvent(Long id, EventRequestDto dto) {
        Event e = eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
        if (dto.getName() != null) e.setName(dto.getName());
        if (dto.getCategory() != null) e.setCategory(dto.getCategory());
        if (dto.getTicketCategory() != null) e.setTicketCategory(dto.getTicketCategory());
        if (dto.getImageUrl() != null) e.setImageUrl(dto.getImageUrl());
        if (dto.getDate() != null && !dto.getDate().isEmpty()) e.setDate(LocalDate.parse(dto.getDate()));
        if (dto.getTime() != null) e.setTime(dto.getTime());
        if (dto.getLocation() != null) e.setLocation(dto.getLocation());
        if (dto.getPrice() != null) e.setPrice(dto.getPrice());
        if (dto.getMaxAttendees() != null) e.setMaxAttendees(dto.getMaxAttendees());
        if (dto.getStatus() != null) e.setStatus(dto.getStatus());
        if (dto.getDescription() != null) e.setDescription(dto.getDescription());
        if (dto.getOrganizer() != null) e.setOrganizer(dto.getOrganizer());
        if (dto.getVenue() != null) e.setVenue(dto.getVenue());
        if (dto.getCapacity() != null) e.setCapacity(dto.getCapacity());
        if (dto.getFeatures() != null) e.setFeatures(dto.getFeatures());

        Event saved = eventRepository.save(e);
        return mapToDto(saved);
    }

    @Override
    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) throw new RuntimeException("Event not found");
        eventRepository.deleteById(id);
    }

    private EventResponseDto mapToDto(Event e) {
        return EventResponseDto.builder()
                .id(e.getId())
                .name(e.getName())
                .category(e.getCategory())
                .ticketCategory(e.getTicketCategory())
                .imageUrl(e.getImageUrl())
                .date(e.getDate() == null ? null : e.getDate().toString())
                .time(e.getTime())
                .location(e.getLocation())
                .price(e.getPrice())
                .maxAttendees(e.getMaxAttendees())
                .currentAttendees(e.getCurrentAttendees())
                .status(e.getStatus())
                .description(e.getDescription())
                .organizer(e.getOrganizer())
                .venue(e.getVenue())
                .capacity(e.getCapacity())
                .features(e.getFeatures())
                .build();
    }
}
