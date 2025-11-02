package com.Backend.Event.Dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO returned after user registration.
 * - Contains success status and message.
 * - Also contains basic user info (id, fullName, emailAddress)
 *   which can be used directly by frontend for user panel display.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegisterResponseDto {
    private boolean success;
    private String message;

    // User details returned after registration
    private Long userId;
    private String fullName;
    private String emailAddress;

    private String jwtToken;

}
