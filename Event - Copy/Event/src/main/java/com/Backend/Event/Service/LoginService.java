package com.Backend.Event.Service;

import com.Backend.Event.Dto.request.LoginRequestDto;
import com.Backend.Event.Dto.response.LoginResponseDto;

public interface LoginService {
    LoginResponseDto loginUser(LoginRequestDto loginRequest);
}
