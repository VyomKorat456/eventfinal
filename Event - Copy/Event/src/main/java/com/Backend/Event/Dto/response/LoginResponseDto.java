package com.Backend.Event.Dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LoginResponseDto {
    private String message;
    private String token;
    private String emailAddress;
    private String fullName;
    private String role;
    private boolean success;

    public LoginResponseDto(String token, String emailAddress, String fullName, String role) {
        this.token = token;
        this.emailAddress = emailAddress;
        this.fullName = fullName;
        this.role = role;
        this.success = true;
    }
}
