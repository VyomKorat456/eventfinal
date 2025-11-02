package com.Backend.Event.Service.ServiceImpl;

import com.Backend.Event.Dto.request.PaymentRequestDto;
import com.Backend.Event.Dto.response.PaymentResponseDto;
import com.Backend.Event.Model.Event;
import com.Backend.Event.Model.Payment;
import com.Backend.Event.Model.User;
import com.Backend.Event.Repository.EventRepository;
import com.Backend.Event.Repository.PaymentRepository;
import com.Backend.Event.Repository.UserRepository;
import com.Backend.Event.Service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;

    private PaymentResponseDto map(Payment p) {
        String eventName = null;
        String ticketCategory = null;
        if (p.getEvent() != null) {
            eventName = p.getEvent().getName();
            ticketCategory = p.getEvent().getTicketCategory();
        }
        String userName = null;
        if (p.getUser() != null) {
            userName = p.getUser().getFullName();
        }
        String date = p.getCreatedAt() == null ? null : p.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE);
        return PaymentResponseDto.builder()
                .id(p.getId())
                .user(userName)
                .email(p.getEmail())
                .event(eventName)
                .ticketCategory(ticketCategory)
                .amount(p.getAmount())
                .method(p.getMethod())
                .date(date)
                .status(p.getStatus())
                .build();
    }

    @Override
    public PaymentResponseDto createPayment(String userEmail, PaymentRequestDto dto) {
        User user = null;
        if (userEmail != null && !userEmail.isBlank()) {
            user = userRepository.findByEmailAddress(userEmail).orElse(null);
        }
        Event event = null;
        if (dto.getEventId() != null) {
            event = eventRepository.findById(dto.getEventId()).orElse(null);
        }
        Payment payment = Payment.builder()
                .user(user)
                .event(event)
                .email(dto.getEmail())
                .amount(dto.getAmount() == null ? 0.0 : dto.getAmount())
                .method(dto.getMethod() == null ? "Unknown" : dto.getMethod())
                .transactionId(dto.getTransactionId())
                .status("Pending")
                .build();
        Payment saved = paymentRepository.save(payment);
        return map(saved);
    }

    @Override
    public List<PaymentResponseDto> listAllPayments() {
        return paymentRepository.findAll().stream().map(this::map).collect(Collectors.toList());
    }

    @Override
    public List<PaymentResponseDto> listMyPayments(String userEmail) {
        User user = userRepository.findByEmailAddress(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return paymentRepository.findByUser(user).stream().map(this::map).collect(Collectors.toList());
    }

    @Override
    public PaymentResponseDto updateStatus(Long id, String status) {
        Payment p = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
        p.setStatus(status);
        return map(paymentRepository.save(p));
    }

    @Override
    public Double getTotalRevenue() {
        return paymentRepository.calculateTotalRevenue();
    }
}