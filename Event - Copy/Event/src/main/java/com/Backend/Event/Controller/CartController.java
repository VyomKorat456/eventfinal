package com.Backend.Event.Controller;

import com.Backend.Event.Dto.request.CartItemRequestDto;
import com.Backend.Event.Dto.response.CartItemResponseDto;
import com.Backend.Event.Service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://localhost:5174"})
public class CartController {

    private final CartService cartService;

    @GetMapping("/items")
    public ResponseEntity<List<CartItemResponseDto>> listMyItems(Authentication auth) {
        String email = auth.getName();
        return ResponseEntity.ok(cartService.listMyCart(email));
    }

    @PostMapping("/items")
    public ResponseEntity<CartItemResponseDto> addItem(Authentication auth, @RequestBody CartItemRequestDto dto) {
        String email = auth.getName();
        return ResponseEntity.ok(cartService.addItem(email, dto));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<CartItemResponseDto> updateItem(Authentication auth, @PathVariable Long id, @RequestBody CartItemRequestDto dto) {
        String email = auth.getName();
        return ResponseEntity.ok(cartService.updateQuantity(email, id, dto.getQuantity()));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<?> removeItem(Authentication auth, @PathVariable Long id) {
        String email = auth.getName();
        cartService.removeItem(email, id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearMyCart(Authentication auth) {
        String email = auth.getName();
        cartService.clearMyCart(email);
        return ResponseEntity.noContent().build();
    }
}