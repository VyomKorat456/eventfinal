package com.Backend.Event.Controller;

import com.Backend.Event.Dto.request.PaymentRequestDto;
import com.Backend.Event.Dto.response.PaymentResponseDto;
import com.Backend.Event.Service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://localhost:5174"})
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    public ResponseEntity<PaymentResponseDto> create(Authentication auth, @RequestBody PaymentRequestDto dto) {
        String email = auth != null ? auth.getName() : null;
        return ResponseEntity.ok(paymentService.createPayment(email, dto));
    }

    @GetMapping
    public ResponseEntity<List<PaymentResponseDto>> listAll() {
        return ResponseEntity.ok(paymentService.listAllPayments());
    }

    @GetMapping("/mine")
    public ResponseEntity<List<PaymentResponseDto>> listMine(Authentication auth) {
        String email = auth.getName();
        return ResponseEntity.ok(paymentService.listMyPayments(email));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<PaymentResponseDto> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(paymentService.updateStatus(id, status));
    }

    @GetMapping("/total-revenue")
    public ResponseEntity<Double> getTotalRevenue() {
        return ResponseEntity.ok(paymentService.getTotalRevenue());
    }
}