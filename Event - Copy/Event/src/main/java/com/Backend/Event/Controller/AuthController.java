package com.Backend.Event.Controller;

import com.Backend.Event.Dto.request.LoginRequestDto;
import com.Backend.Event.Dto.response.LoginResponseDto;
import com.Backend.Event.Security.utility.JwtUtil;
import com.Backend.Event.Dto.request.RegisterRequestDto;
import com.Backend.Event.Dto.response.RegisterResponseDto;
import com.Backend.Event.Service.AuthService;
import com.Backend.Event.Service.LoginService;
import com.Backend.Event.Dto.request.GoogleAuthRequestDto;
import com.Backend.Event.Repository.UserRepository;
import com.Backend.Event.Model.User;
import com.Backend.Event.Model.Enum.AuthProvider;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for authentication operations.
 * - Handles user registration and login
 * - Returns JWT token upon successful authentication
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://localhost:5174"})
public class AuthController {

    @PostMapping("/register/admin")
    public ResponseEntity<RegisterResponseDto> registerAdmin(
            @Valid @RequestBody RegisterRequestDto registerRequestDto) {
        RegisterResponseDto response = authService.registerAdmin(registerRequestDto);
        if (response.isSuccess()) {
            String role = "ROLE_ADMIN";
            String token = jwtUtil.generateToken(response.getEmailAddress(), role);
            response.setJwtToken(token);
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    private final AuthService authService;
    private final JwtUtil jwtUtil;
    private final LoginService loginService;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    @Value("${google.clientId:}")
    private String googleClientId;

    /**
     * User Registration
     * @param registerRequestDto DTO with name, email, password, etc.
     * @return RegisterResponseDto including JWT token
     */
    @PostMapping("/register")
    public ResponseEntity<RegisterResponseDto> registerUser(
            @Valid @RequestBody RegisterRequestDto registerRequestDto) {

        RegisterResponseDto response = authService.registerUser(registerRequestDto);

        if (response.isSuccess()) {
            // Generate JWT token with default USER role for new registrations
            String role = "ROLE_USER"; // New registrations default to USER role
            String token = jwtUtil.generateToken(response.getEmailAddress(), role);
            response.setJwtToken(token); // Set token in response using the correct setter
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * User Login
     * @param loginRequest DTO with email and password
     * @return RegisterResponseDto including JWT token if login successful
     */

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDto> login(@RequestBody LoginRequestDto loginRequest) {
        // Get login response which includes user details
        LoginResponseDto response = loginService.loginUser(loginRequest);
        
        // If login was successful
        if (response.getToken() != null) {
            // Get user from repository to check role
            userRepository.findByEmailAddress(response.getEmailAddress())
                .ifPresent(user -> {
                    // Generate token with role
                    String role = user.getRole() != null ? "ROLE_" + user.getRole().name() : "ROLE_USER";
                    String token = jwtUtil.generateToken(user.getEmailAddress(), role);
                    response.setToken(token);
                });
        }
        
        return ResponseEntity.ok(response);
    }

    /**
     * Google Sign-in endpoint
     * Accepts a Google ID token (from client) and verifies it using Google's tokeninfo endpoint.
     * If valid, find or create a user and return a LoginResponseDto containing our app JWT.
     */
    @PostMapping("/google")
    public ResponseEntity<LoginResponseDto> googleLogin(@RequestBody GoogleAuthRequestDto req) {
        try {
            String idToken = req.getIdToken();
            if (idToken == null || idToken.isBlank()) {
                return ResponseEntity.badRequest().body(LoginResponseDto.builder().message("Missing idToken").build());
            }

            // Verify token with Google's tokeninfo endpoint
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest r = HttpRequest.newBuilder()
                    .uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken))
                    .GET()
                    .build();

            HttpResponse<String> resp = client.send(r, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) {
                return ResponseEntity.status(401).body(LoginResponseDto.builder().message("Invalid Google ID token").build());
            }

            Map<String, Object> payload = objectMapper.readValue(resp.body(), Map.class);
            // payload contains: email, email_verified, name, picture, aud
            String email = (String) payload.get("email");
            String name = (String) payload.get("name");
            String aud = (String) payload.get("aud");

            // validate audience if client id configured
            if (googleClientId != null && !googleClientId.isBlank()) {
                if (aud == null || !aud.equals(googleClientId)) {
                    return ResponseEntity.status(401).body(LoginResponseDto.builder().message("Invalid audience in Google ID token").build());
                }
            }

            if (email == null || email.isBlank()) {
                return ResponseEntity.status(401).body(LoginResponseDto.builder().message("Google token missing email").build());
            }

            // find or create user
            User user = userRepository.findByEmailAddress(email).orElseGet(() -> {
                User u = User.builder()
                        .fullName(name == null ? email : name)
                        .emailAddress(email)
                        .provider(AuthProvider.GOOGLE)
                        .location("")
                        .build();
                return userRepository.save(u);
            });

            String role = user.getRole() != null ? user.getRole().name() : "USER";
            String token = jwtUtil.generateToken(user.getEmailAddress(), "ROLE_" + role);
            LoginResponseDto out = new LoginResponseDto(token, user.getEmailAddress(), user.getFullName(), role);
            return ResponseEntity.ok(out);
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(500).body(LoginResponseDto.builder().message("Google login failed").build());
        }
    }

    /**
     * Google Login Credentials endpoint
     * Accepts Google login credentials and checks if the user exists.
     */
    @PostMapping("/google-login")
    public ResponseEntity<?> googleLogin(@RequestBody Map<String, String> request) {
        String credential = request.get("credential");
        if (credential == null || credential.isEmpty()) {
            return ResponseEntity.badRequest().body("Invalid credential");
        }

        // Verify the Google credential (mock implementation)
        boolean userExists = mockVerifyGoogleCredential(credential);

        if (userExists) {
            return ResponseEntity.ok(Map.of("exists", true));
        } else {
            return ResponseEntity.ok(Map.of("exists", false));
        }
    }

    private boolean mockVerifyGoogleCredential(String credential) {
        // Mock verification logic
        return credential.equals("valid-google-credential");
    }
}
