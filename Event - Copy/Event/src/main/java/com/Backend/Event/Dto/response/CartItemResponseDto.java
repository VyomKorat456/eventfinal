package com.Backend.Event.Dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItemResponseDto {
    private Long id;
    private Long eventId;
    private String name;
    private String imageUrl;
    private String venue;
    private String date;
    private String time;
    private Double unitPrice;
    private Integer quantity;
    private Double totalPrice;
}