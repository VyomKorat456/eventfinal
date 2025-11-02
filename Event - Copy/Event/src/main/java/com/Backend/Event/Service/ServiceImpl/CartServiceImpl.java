package com.Backend.Event.Service.ServiceImpl;

import com.Backend.Event.Dto.request.CartItemRequestDto;
import com.Backend.Event.Dto.response.CartItemResponseDto;
import com.Backend.Event.Model.CartItem;
import com.Backend.Event.Model.Event;
import com.Backend.Event.Model.User;
import com.Backend.Event.Repository.CartItemRepository;
import com.Backend.Event.Repository.EventRepository;
import com.Backend.Event.Repository.UserRepository;
import com.Backend.Event.Service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;

    private CartItemResponseDto mapToDto(CartItem item) {
        Event e = item.getEvent();
        return CartItemResponseDto.builder()
                .id(item.getId())
                .eventId(e.getId())
                .name(e.getName())
                .imageUrl(e.getImageUrl())
                .venue(e.getVenue())
                .date(e.getDate() == null ? null : e.getDate().toString())
                .time(e.getTime())
                .unitPrice(item.getUnitPrice())
                .quantity(item.getQuantity())
                .totalPrice(item.getUnitPrice() * item.getQuantity())
                .build();
    }

    @Override
    public List<CartItemResponseDto> listMyCart(String userEmail) {
        User user = userRepository.findByEmailAddress(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return cartItemRepository.findByUser(user).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public CartItemResponseDto addItem(String userEmail, CartItemRequestDto dto) {
        User user = userRepository.findByEmailAddress(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Event event = eventRepository.findById(dto.getEventId())
                .orElseThrow(() -> new RuntimeException("Event not found"));

        int qty = dto.getQuantity() == null ? 1 : Math.max(1, Math.min(dto.getQuantity(), 5));

        CartItem item = cartItemRepository.findByUserAndEvent(user, event)
                .map(ci -> {
                    int newQty = Math.min(ci.getQuantity() + qty, 5);
                    ci.setQuantity(newQty);
                    return ci;
                })
                .orElseGet(() -> CartItem.builder()
                        .user(user)
                        .event(event)
                        .quantity(qty)
                        .unitPrice(event.getPrice() != null ? event.getPrice() : 0.0)
                        .build());

        CartItem saved = cartItemRepository.save(item);
        return mapToDto(saved);
    }

    @Override
    public CartItemResponseDto updateQuantity(String userEmail, Long itemId, Integer quantity) {
        User user = userRepository.findByEmailAddress(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (!item.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to update this cart item");
        }
        int qty = quantity == null ? 1 : Math.max(1, Math.min(quantity, 5));
        item.setQuantity(qty);
        return mapToDto(cartItemRepository.save(item));
    }

    @Override
    public void removeItem(String userEmail, Long itemId) {
        User user = userRepository.findByEmailAddress(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (!item.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to remove this cart item");
        }
        cartItemRepository.delete(item);
    }

    @Override
    public void clearMyCart(String userEmail) {
        User user = userRepository.findByEmailAddress(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<CartItem> items = cartItemRepository.findByUser(user);
        cartItemRepository.deleteAll(items);
    }
}