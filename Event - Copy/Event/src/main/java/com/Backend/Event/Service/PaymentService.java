package com.Backend.Event.Service;

import com.Backend.Event.Dto.request.PaymentRequestDto;
import com.Backend.Event.Dto.response.PaymentResponseDto;

import java.util.List;

public interface PaymentService {
    PaymentResponseDto createPayment(String userEmail, PaymentRequestDto dto);
    List<PaymentResponseDto> listAllPayments();
    List<PaymentResponseDto> listMyPayments(String userEmail);
    PaymentResponseDto updateStatus(Long id, String status);
    Double getTotalRevenue();
}