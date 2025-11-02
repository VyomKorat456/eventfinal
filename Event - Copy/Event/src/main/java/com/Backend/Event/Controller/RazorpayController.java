package com.Backend.Event.Controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments/razorpay")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175"})
public class RazorpayController {

    @PostMapping("/order")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> body) {
        try {
            String keyId = System.getenv("RAZORPAY_KEY_ID");
            String keySecret = System.getenv("RAZORPAY_KEY_SECRET");
            if (keyId == null || keySecret == null) {
                return ResponseEntity.status(500).body(Map.of("error", "Razorpay keys not configured on server"));
            }

            double amount = 0.0;
            if (body.get("amount") instanceof Number) {
                amount = ((Number) body.get("amount")).doubleValue();
            } else if (body.get("amount") instanceof String) {
                amount = Double.parseDouble((String) body.get("amount"));
            }
            int amountPaise = (int) Math.round(amount * 100);

            com.razorpay.RazorpayClient client = new com.razorpay.RazorpayClient(keyId, keySecret);
            org.json.JSONObject orderRequest = new org.json.JSONObject();
            orderRequest.put("amount", amountPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("payment_capture", 1);

            com.razorpay.Order order = client.orders.create(orderRequest);
            String orderId = order.get("id");
            return ResponseEntity.ok(Map.of("orderId", orderId, "amount", amountPaise, "currency", "INR"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Failed to create order", "details", e.getMessage()));
        }
    }
}