package com.Backend.Event.Service;

import com.Backend.Event.Model.Event;
import com.Backend.Event.Model.Ticket;
import com.Backend.Event.Model.EventTicket;
import com.Backend.Event.Repository.EventRepository;
import com.Backend.Event.Repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import jakarta.mail.MessagingException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.Map;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.MultiFormatWriter;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import java.util.HashMap;

@Service
public class TicketService {
    
    @Autowired
    private TicketRepository ticketRepository;
    
    @Autowired
    private EventRepository eventRepository;
    
    @Autowired
    private EmailService emailService;
    
    @Value("${qrcode.storage.path:uploads/qrcodes}")
    private String qrcodePath;

    @Value("${server.url:http://localhost:8080}")
    private String serverUrl;

    @Transactional
    public Ticket releaseTicket(Long eventId, String userEmail, String ticketType) throws Exception {
        // Debug logging
        System.out.println("=== Ticket Release Request ===");
        System.out.println("EventID: " + eventId);
        System.out.println("UserEmail: " + userEmail);
        System.out.println("TicketType: " + ticketType);
        
        // Input validation with specific error messages
        if (eventId == null) {
            throw new IllegalArgumentException("Event ID is required");
        }
        if (!StringUtils.hasText(userEmail)) {
            throw new IllegalArgumentException("User email is required");
        }
        if (!StringUtils.hasText(ticketType)) {
            throw new IllegalArgumentException("Ticket type is required");
        }
        
        // Validate that event exists
        var eventOptional = eventRepository.findById(eventId);
        if (eventOptional.isEmpty()) {
            System.out.println("Event not found with ID: " + eventId);
            throw new RuntimeException("Event not found with ID: " + eventId);
        }
        System.out.println("Found event: " + eventOptional.get().getName());

        // Validate email format
        if (!userEmail.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new IllegalArgumentException("Invalid email format");
        }

        // Check if event exists and is active
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new RuntimeException("Event not found with ID: " + eventId));

        LocalDate eventDate = event.getDate();
        if (eventDate != null && eventDate.isBefore(LocalDate.now())) {
            throw new IllegalStateException("Event has already passed");
        }

        // Check for duplicate ticket
        if (ticketRepository.existsByEvent_IdAndUserEmailAndTicketType(eventId, userEmail, ticketType)) {
            throw new IllegalStateException("Ticket already exists for this user and event");
        }

        try {
            // Create ticket
            Ticket ticket = new Ticket();
            ticket.setEvent(event);
            ticket.setUserEmail(userEmail);
            ticket.setTicketType(ticketType);
            ticket.setTicketNumber(generateTicketNumber());
            ticket.setIssuedAt(LocalDateTime.now());
            ticket.setStatus("ACTIVE");

            // Generate verification URL for QR code
            String verificationUrl = serverUrl + "/api/tickets/verify/" + generateTicketNumber();
            String qrCodeFileName = generateQRCode(verificationUrl);
            ticket.setQrCodePath(qrCodeFileName);

            // Save ticket
            ticket = ticketRepository.save(ticket);

            // Prepare email data
            EventTicket eventTicket = new EventTicket();
            eventTicket.setEventName(event.getName());
            eventTicket.setEventDate(event.getDate().toString());
            eventTicket.setEventVenue(event.getVenue());
            eventTicket.setTicketType(ticketType);
            eventTicket.setEventImageUrl(event.getImageUrl());
            eventTicket.setUserEmail(userEmail);
            eventTicket.setTicketNumber(ticket.getTicketNumber());

            // Get the full path to the QR code file
            Path fullQrCodePath = getQrCodeFullPath(ticket.getQrCodePath());
            String ticketDetails = String.format("""
                <table style="border-collapse: collapse; width: 100%%;">
                    <tr><th style="text-align: left; padding: 8px;">Ticket Number:</th><td>%s</td></tr>
                    <tr><th style="text-align: left; padding: 8px;">Event:</th><td>%s</td></tr>
                    <tr><th style="text-align: left; padding: 8px;">Date:</th><td>%s</td></tr>
                    <tr><th style="text-align: left; padding: 8px;">Time:</th><td>%s</td></tr>
                    <tr><th style="text-align: left; padding: 8px;">Venue:</th><td>%s</td></tr>
                    <tr><th style="text-align: left; padding: 8px;">Type:</th><td>%s</td></tr>
                </table>
                """,
                ticket.getTicketNumber(),
                event.getName(),
                event.getDate(),
                event.getTime(),
                event.getVenue(),
                ticket.getTicketType()
            );
            
            emailService.sendTicketEmail(
                ticket.getUserEmail(),
                ticketDetails,
                fullQrCodePath.toString()
            );

            return ticket;

        } catch (IOException e) {
            throw new RuntimeException("Failed to generate QR code: " + e.getMessage(), e);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send ticket email: " + e.getMessage(), e);
        }
    }

    private String generateTicketNumber() {
        return "TKT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private Path getQrCodeFullPath(String fileName) {
        Path qrPath;
        if (Paths.get(qrcodePath).isAbsolute()) {
            qrPath = Paths.get(qrcodePath);
        } else {
            qrPath = Paths.get(System.getProperty("user.dir"), qrcodePath);
        }
        return qrPath.resolve(fileName);
    }

    private String generateQRCode(String data) throws WriterException, IOException {
        String fileName = UUID.randomUUID().toString() + ".png";
        
        // Get the full path for the QR code
        Path qrCodeFullPath = getQrCodeFullPath(fileName);
        
        // Create directories if they don't exist
        Files.createDirectories(qrCodeFullPath.getParent());
        
        System.out.println("Generating QR code at: " + qrCodeFullPath.toString());

        // QR code settings
        Map<EncodeHintType, Object> hints = new HashMap<>();
        hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
        hints.put(EncodeHintType.MARGIN, 2);

        // Generate QR code
        BitMatrix matrix = new MultiFormatWriter().encode(
            data,
            BarcodeFormat.QR_CODE,
            300,
            300,
            hints
        );

        // Save QR code image
        MatrixToImageWriter.writeToPath(matrix, "PNG", qrCodeFullPath);
        return fileName;
    }
}