package com.Backend.Event.Dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserRequestDto {
    private String fullName;
    private String emailAddress;
    private String role; // e.g., ADMIN, USER
    private String status; // Active / Inactive
    private String photoUrl;
    private String location;
}
