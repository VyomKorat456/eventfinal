package com.Backend.Event.Service;

import com.Backend.Event.Dto.request.RegisterRequestDto;
import com.Backend.Event.Dto.response.RegisterResponseDto;

/**
 * Service interface for authentication-related operations.
 * - Handles user registration and login logic.
 * - Other auth methods (like Google OAuth2) can also be added here later.
 */
public interface AuthService {

    /**
     * Registers a new user with local signup (email/password).
     *
     * @param registerRequestDto DTO containing registration details
     * @return RegisterResponseDto containing success status, message, and user info
     */
    RegisterResponseDto registerUser(RegisterRequestDto registerRequestDto);

    /**
     * Registers a new admin user with local signup (email/password).
     *
     * @param registerRequestDto DTO containing registration details
     * @return RegisterResponseDto containing success status, message, and admin user info
     */
    RegisterResponseDto registerAdmin(RegisterRequestDto registerRequestDto);
}
