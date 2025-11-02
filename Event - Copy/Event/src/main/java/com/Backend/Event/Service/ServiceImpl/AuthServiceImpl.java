package com.Backend.Event.Service.ServiceImpl;

import com.Backend.Event.Dto.request.RegisterRequestDto;
import com.Backend.Event.Dto.response.RegisterResponseDto;
import com.Backend.Event.Model.Enum.AuthProvider;
import com.Backend.Event.Model.Enum.UserRole;
import com.Backend.Event.Model.User;
import com.Backend.Event.Repository.UserRepository;
import com.Backend.Event.Service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Implementation of AuthService.
 * Handles registration logic: validation, password encoding, saving user to DB.
 */
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder; // Will configure in SecurityConfig

    @Override
    public RegisterResponseDto registerAdmin(RegisterRequestDto registerRequestDto) {
        // 1️⃣ Check if passwords match
        if (!registerRequestDto.getPassword().equals(registerRequestDto.getConfirmPassword())) {
            return RegisterResponseDto.builder()
                    .success(false)
                    .message("Passwords do not match")
                    .build();
        }

        // 2️⃣ Check if email is already registered
        if (userRepository.existsByEmailAddress(registerRequestDto.getEmailAddress())) {
            return RegisterResponseDto.builder()
                    .success(false)
                    .message("Email address is already registered")
                    .build();
        }

        // 3️⃣ Create new Admin User entity
        User newUser = User.builder()
                .fullName(registerRequestDto.getFullName())
                .emailAddress(registerRequestDto.getEmailAddress())
                .password(passwordEncoder.encode(registerRequestDto.getPassword()))
                .location(registerRequestDto.getLocation())
                .provider(AuthProvider.LOCAL)
                .role(UserRole.ADMIN)  // Set role as ADMIN
                .build();

        // 4️⃣ Save admin to database
        User savedUser = userRepository.save(newUser);

        // 5️⃣ Return response DTO
        return RegisterResponseDto.builder()
                .success(true)
                .message("Admin registered successfully")
                .userId(savedUser.getId())
                .fullName(savedUser.getFullName())
                .emailAddress(savedUser.getEmailAddress())
                .build();
    }

    @Override
    public RegisterResponseDto registerUser(RegisterRequestDto registerRequestDto) {

        // 1️⃣ Check if passwords match
        if (!registerRequestDto.getPassword().equals(registerRequestDto.getConfirmPassword())) {
            return RegisterResponseDto.builder()
                    .success(false)
                    .message("Passwords do not match")
                    .build();
        }

        // 2️⃣ Check if email is already registered
        if (userRepository.existsByEmailAddress(registerRequestDto.getEmailAddress())) {
            return RegisterResponseDto.builder()
                    .success(false)
                    .message("Email address is already registered")
                    .build();
        }

        // 3️⃣ Create new User entity
        User newUser = User.builder()
                .fullName(registerRequestDto.getFullName())
                .emailAddress(registerRequestDto.getEmailAddress())
                .password(passwordEncoder.encode(registerRequestDto.getPassword())) // encode password
                .location(registerRequestDto.getLocation())
                .provider(AuthProvider.LOCAL)
                .role(UserRole.USER)  // Set default role as USER
                .build();

        // 4️⃣ Save user to database
        User savedUser = userRepository.save(newUser);

        // 5️⃣ Return response DTO
        return RegisterResponseDto.builder()
                .success(true)
                .message("User registered successfully")
                .userId(savedUser.getId())
                .fullName(savedUser.getFullName())
                .emailAddress(savedUser.getEmailAddress())
                .build();
    }
}
