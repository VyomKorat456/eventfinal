package com.Backend.Event.Service.ServiceImpl;

import com.Backend.Event.Dto.request.LoginRequestDto;
import com.Backend.Event.Dto.response.LoginResponseDto;
import com.Backend.Event.Security.utility.JwtUtil;
import com.Backend.Event.Service.LoginService;
import com.Backend.Event.Repository.UserRepository;
import com.Backend.Event.Model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoginServiceImpl implements LoginService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder; // if using encoded passwords
    private final JwtUtil jwtUtil;

    @Override
    public LoginResponseDto loginUser(LoginRequestDto loginRequest) {
        User user = userRepository.findByEmailAddress(loginRequest.getEmailAddress())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        // Get user role and format it properly for Spring Security
        String role = user.getRole() != null ? "ROLE_" + user.getRole().name() : "ROLE_USER";
        
        // Generate JWT token with role
        String token = jwtUtil.generateToken(user.getEmailAddress(), role);
        
        LoginResponseDto response = new LoginResponseDto(token, user.getEmailAddress(), user.getFullName(), role);
        response.setMessage("Login successful");
        response.setSuccess(true);
        return response;
    }
}
