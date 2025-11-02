package com.Backend.Event.Service;

import com.Backend.Event.Dto.request.CartItemRequestDto;
import com.Backend.Event.Dto.response.CartItemResponseDto;

import java.util.List;

public interface CartService {
    List<CartItemResponseDto> listMyCart(String userEmail);
    CartItemResponseDto addItem(String userEmail, CartItemRequestDto dto);
    CartItemResponseDto updateQuantity(String userEmail, Long itemId, Integer quantity);
    void removeItem(String userEmail, Long itemId);
    void clearMyCart(String userEmail);
}