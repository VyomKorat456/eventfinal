package com.Backend.Event.Controller;

import com.Backend.Event.Dto.response.DashboardResponseDto;
import com.Backend.Event.Dto.response.EventResponseDto;
import com.Backend.Event.Dto.response.UserResponseDto;
import com.Backend.Event.Repository.EventRepository;
import com.Backend.Event.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://localhost:5174"})
public class DashboardController {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<DashboardResponseDto> getDashboard() {
        Long totalEvents = eventRepository.count();
        Long totalUsers = userRepository.count();
        Long activeEvents = eventRepository.findAll().stream().filter(e -> "Active".equalsIgnoreCase(e.getStatus())).count();

        List<EventResponseDto> recentEvents = eventRepository.findAll().stream()
                .sorted((a, b) -> b.getId().compareTo(a.getId()))
                .limit(4)
                .map(e -> EventResponseDto.builder()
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
                        .build())
                .collect(Collectors.toList());

        List<UserResponseDto> recentUsers = userRepository.findAll().stream()
                .sorted((a, b) -> b.getId().compareTo(a.getId()))
                .limit(4)
                .map(u -> UserResponseDto.builder()
                        .id(u.getId())
                        .fullName(u.getFullName())
                        .emailAddress(u.getEmailAddress())
                        .role(u.getRole() == null ? null : u.getRole().name())
                        .status(u.getStatus())
                        .photoUrl(u.getPhotoUrl())
                        .joinedAt(u.getJoinedAt() == null ? null : u.getJoinedAt().toString())
                        .build())
                .collect(Collectors.toList());

        DashboardResponseDto dto = DashboardResponseDto.builder()
                .totalEvents(totalEvents)
                .totalUsers(totalUsers)
                .activeEvents(activeEvents)
                .recentEvents(recentEvents)
                .recentUsers(recentUsers)
                .build();

        return ResponseEntity.ok(dto);
    }
}
