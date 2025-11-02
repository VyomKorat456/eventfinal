package com.Backend.Event.Controller;

import com.Backend.Event.Service.EmailService;
import com.Backend.Event.Service.TicketService;
import com.Backend.Event.Model.Ticket;
import com.Backend.Event.Model.EventTicket;
import com.Backend.Event.Repository.TicketRepository;
import com.Backend.Event.Repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.mail.MessagingException;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*", allowedHeaders = "*")
@PreAuthorize("hasRole('ADMIN')")  // Ensure only admins can access these endpoints
public class AdminController {

    private static final Logger logger = LoggerFactory.getLogger(AdminController.class);

    @Autowired
    private EmailService emailService;

    @Autowired
    private TicketService ticketService;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private EventRepository eventRepository;

    @PostMapping("/release-ticket")
    public ResponseEntity<?> releaseTicket(@Valid @RequestBody Map<String, String> request) {
        try {
            // Validate input
            String userEmail = request.get("email");
            String eventId = request.get("eventId");
            String ticketType = request.get("ticketType");

            // Validate required fields
            Map<String, String> validationErrors = new HashMap<>();
            if (userEmail == null || userEmail.trim().isEmpty()) {
                validationErrors.put("email", "Email is required");
            }
            if (eventId == null || eventId.trim().isEmpty()) {
                validationErrors.put("eventId", "Event ID is required");
            }
            if (ticketType == null || ticketType.trim().isEmpty()) {
                validationErrors.put("ticketType", "Ticket type is required");
            }

            if (!validationErrors.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new HashMap<String, Object>() {{
                        put("status", "error");
                        put("message", "Validation failed");
                        put("errors", validationErrors);
                    }});
            }

            // Validate email format
            if (!userEmail.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
                return ResponseEntity.badRequest()
                    .body(new HashMap<String, Object>() {{
                        put("status", "error");
                        put("message", "Invalid email format");
                    }});
            }

            // Debug logging
            logger.info("Processing ticket release request - eventId: {}, email: {}, type: {}", 
                       eventId, userEmail, ticketType);
            
            // Check if event exists first
            if (!eventRepository.existsById(Long.parseLong(eventId))) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                    .body(new HashMap<String, Object>() {{
                        put("status", "error");
                        put("message", "Event not found");
                        put("details", new HashMap<String, Object>() {{
                            put("eventId", eventId);
                        }});
                    }});
            }

            // Parse eventId safely
            Long eventIdLong;
            try {
                eventIdLong = Long.parseLong(eventId);
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest()
                    .body(new HashMap<String, Object>() {{
                        put("status", "error");
                        put("message", "Invalid event ID format");
                    }});
            }

            // Release ticket using service
            Ticket ticket = ticketService.releaseTicket(
                eventIdLong,
                userEmail,
                ticketType
            );

            return ResponseEntity.ok()
                .body(new HashMap<String, Object>() {{
                    put("status", "success");
                    put("message", "Ticket released successfully");
                    put("data", new HashMap<String, Object>() {{
                        put("ticketId", ticket.getId());
                        put("ticketNumber", ticket.getTicketNumber());
                        put("userEmail", ticket.getUserEmail());
                        put("eventId", ticket.getEvent().getId());
                        put("ticketType", ticket.getTicketType());
                        put("issuedAt", ticket.getIssuedAt());
                    }});
                }});

        } catch (Exception e) {
            // Log the error with context
            logger.error("Failed to release ticket: {}", e.getMessage(), e);
            
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth != null ? auth.getName() : "unknown";
            
            // Create detailed error response
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                .body(new HashMap<String, Object>() {{
                    put("status", "error");
                    put("message", "Failed to release ticket: " + e.getMessage());
                    put("errorType", e.getClass().getSimpleName());
                    put("details", new HashMap<String, Object>() {{
                        put("email", request.get("email"));
                        put("eventId", request.get("eventId"));
                        put("ticketType", request.get("ticketType"));
                        put("user", username);
                        put("timestamp", System.currentTimeMillis());
                    }});
                }});
        }
    }

    @PostMapping("/release-all-tickets")
    public ResponseEntity<?> releaseAllTickets(@Valid @RequestBody List<Map<String, String>> requests) {
        List<Map<String, Object>> errors = new ArrayList<>();
        List<Map<String, Object>> successes = new ArrayList<>();

        for (Map<String, String> request : requests) {
            try {
                String userEmail = request.get("email");
                String eventId = request.get("eventId");
                String ticketType = request.get("ticketType");

                // Validate required fields for this ticket
                Map<String, String> validationErrors = new HashMap<>();
                if (userEmail == null || userEmail.trim().isEmpty()) {
                    validationErrors.put("email", "Email is required");
                }
                if (eventId == null || eventId.trim().isEmpty()) {
                    validationErrors.put("eventId", "Event ID is required");
                }
                if (ticketType == null || ticketType.trim().isEmpty()) {
                    validationErrors.put("ticketType", "Ticket type is required");
                }

                if (!validationErrors.isEmpty()) {
                    errors.add(new HashMap<String, Object>() {{
                        put("email", userEmail);
                        put("eventId", eventId);
                        put("errors", validationErrors);
                    }});
                    continue;
                }

                // Validate email format
                if (!userEmail.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
                    errors.add(new HashMap<String, Object>() {{
                        put("email", userEmail);
                        put("eventId", eventId);
                        put("error", "Invalid email format");
                    }});
                    continue;
                }

                Ticket ticket = ticketService.releaseTicket(
                    Long.parseLong(eventId),
                    userEmail,
                    ticketType
                );

                successes.add(new HashMap<String, Object>() {{
                    put("ticketId", ticket.getId());
                    put("ticketNumber", ticket.getTicketNumber());
                    put("userEmail", ticket.getUserEmail());
                    put("eventId", ticket.getEvent().getId());
                    put("ticketType", ticket.getTicketType());
                    put("issuedAt", ticket.getIssuedAt());
                }});

            } catch (Exception e) {
                errors.add(new HashMap<String, Object>() {{
                    put("email", request.get("email"));
                    put("eventId", request.get("eventId"));
                    put("error", e.getMessage());
                }});
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("status", errors.isEmpty() ? "success" : 
                              successes.isEmpty() ? "error" : "partial");
        response.put("message", errors.isEmpty() ? "All tickets released successfully" :
                               successes.isEmpty() ? "Failed to release any tickets" :
                               "Some tickets were released successfully");
        response.put("data", new HashMap<String, Object>() {{
            put("successes", successes);
            put("errors", errors);
        }});

        HttpStatus status = errors.isEmpty() ? HttpStatus.OK : 
                          successes.isEmpty() ? HttpStatus.INTERNAL_SERVER_ERROR :
                          HttpStatus.PARTIAL_CONTENT;

        return ResponseEntity.status(status).body(response);
    }

    @GetMapping("/event/{eventId}/tickets")
    public ResponseEntity<?> getEventTickets(@PathVariable Long eventId) {
        try {
            // Validate event exists
            if (!eventRepository.existsById(eventId)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new HashMap<String, Object>() {{
                        put("status", "error");
                        put("message", "Event not found");
                    }});
            }

            List<Ticket> tickets = ticketRepository.findByEvent_Id(eventId);
            
            return ResponseEntity.ok()
                .body(new HashMap<String, Object>() {{
                    put("status", "success");
                    put("message", "Tickets retrieved successfully");
                    put("data", tickets.stream()
                        .map(ticket -> new HashMap<String, Object>() {{
                            put("id", ticket.getId());
                            put("ticketNumber", ticket.getTicketNumber());
                            put("userEmail", ticket.getUserEmail());
                            put("ticketType", ticket.getTicketType());
                            put("status", ticket.getStatus());
                            put("issuedAt", ticket.getIssuedAt());
                        }})
                        .toList());
                }});
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new HashMap<String, Object>() {{
                    put("status", "error");
                    put("message", "Failed to fetch tickets");
                    put("error", e.getMessage());
                }});
        }
    }

    @GetMapping("/events")
    public ResponseEntity<?> getEvents() {
        try {
            var events = eventRepository.findAll();
            return ResponseEntity.ok()
                .body(new HashMap<String, Object>() {{
                    put("status", "success");
                    put("message", "Events retrieved successfully");
                    put("data", events.stream()
                        .map(event -> new HashMap<String, Object>() {{
                            put("id", event.getId());
                            put("name", event.getName());
                            put("category", event.getCategory());
                            put("ticketCategory", event.getTicketCategory());
                            put("date", event.getDate());
                            put("time", event.getTime());
                            put("venue", event.getVenue());
                            put("capacity", event.getCapacity());
                            put("maxAttendees", event.getMaxAttendees());
                            put("currentAttendees", event.getCurrentAttendees());
                            put("status", event.getStatus());
                            put("imageUrl", event.getImageUrl());
                        }})
                        .toList());
                }});
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new HashMap<String, Object>() {{
                    put("status", "error");
                    put("message", "Failed to fetch events");
                    put("error", e.getMessage());
                }});
        }
    }
}