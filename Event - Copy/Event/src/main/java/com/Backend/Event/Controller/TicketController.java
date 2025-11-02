package com.Backend.Event.Controller;

import com.Backend.Event.Model.EventTicket;
import com.Backend.Event.Model.Ticket;
import com.Backend.Event.Service.TicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/tickets")
@CrossOrigin(origins = "*")
public class TicketController {

    @Autowired
    private TicketService ticketService;

    @PostMapping("/release")
    public ResponseEntity<?> releaseTicket(@RequestBody Map<String, Object> request) {
        try {
            Long eventId = Long.parseLong(request.get("eventId").toString());
            String userEmail = request.get("userEmail").toString();
            String ticketType = request.get("ticketType").toString();

            Ticket ticket = ticketService.releaseTicket(eventId, userEmail, ticketType);
            return ResponseEntity.ok(ticket);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to release ticket: " + e.getMessage());
        }
    }

    @PostMapping("/release-bulk")
    public ResponseEntity<?> releaseTickets(@RequestBody List<Map<String, Object>> requests) {
        try {
            for (Map<String, Object> request : requests) {
                Long eventId = Long.parseLong(request.get("eventId").toString());
                String userEmail = request.get("userEmail").toString();
                String ticketType = request.get("ticketType").toString();

                ticketService.releaseTicket(eventId, userEmail, ticketType);
            }
            return ResponseEntity.ok("All tickets released successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to release tickets: " + e.getMessage());
        }
    }
}