package com.Backend.Event.Dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LoginRequestDto {

    @NotBlank(message = "Email address must not be blank")
    private String emailAddress;

    @NotBlank(message = "Password must not be blank")
    private String password;
}
