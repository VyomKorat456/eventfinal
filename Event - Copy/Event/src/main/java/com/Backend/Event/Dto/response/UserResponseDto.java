package com.Backend.Event.Dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponseDto {
    private Long id;
    private String fullName;
    private String emailAddress;
    private String role;
    private String status;
    private String photoUrl;
    private String joinedAt; // ISO date string
    private String location;
}
