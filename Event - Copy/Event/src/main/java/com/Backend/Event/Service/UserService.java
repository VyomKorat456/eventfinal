package com.Backend.Event.Service;

import com.Backend.Event.Dto.request.UserRequestDto;
import com.Backend.Event.Dto.response.UserResponseDto;

import java.util.List;

public interface UserService {
    List<UserResponseDto> getAllUsers();
    UserResponseDto getUserById(Long id);
    UserResponseDto createUser(UserRequestDto dto);
    UserResponseDto updateUser(Long id, UserRequestDto dto);
    void deleteUser(Long id);
}
