package com.Backend.Event.Dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentResponseDto {
    private Long id;
    private String user;
    private String email;
    private String event;
    private String ticketCategory;
    private Double amount;
    private String method;
    private String date;
    private String status;
}