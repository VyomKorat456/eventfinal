package com.Backend.Event.Dto.request;

import lombok.Data;

@Data
public class PaymentRequestDto {
    private Long eventId; // payment per cart item
    private Double amount;
    private String method; // UPI, Card, NetBanking, Free
    private String email; // email to send ticket
    private String transactionId; // Razorpay payment/transaction id (optional)
}