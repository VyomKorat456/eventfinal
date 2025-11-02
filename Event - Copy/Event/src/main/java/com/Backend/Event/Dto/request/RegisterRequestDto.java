package com.Backend.Event.Dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for registration request received from frontend.
 * - Contains confirmPassword so frontend and backend can validate equality.
 * - NOTE: confirmPassword should NOT be persisted to database.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegisterRequestDto {

    @NotBlank(message = "Full name must not be blank")
    private String fullName;

    @NotBlank(message = "Email address must not be blank")
    @Email(message = "Email address must be a valid email")
    private String emailAddress;

    @NotBlank(message = "Password must not be blank")
    @Size(min = 6, message = "Password must be at least 6 characters long")
    private String password;

    @NotBlank(message = "Confirm password must not be blank")
    private String confirmPassword;

    @NotBlank(message = "Location (city) must not be blank")
    private String location;
}
