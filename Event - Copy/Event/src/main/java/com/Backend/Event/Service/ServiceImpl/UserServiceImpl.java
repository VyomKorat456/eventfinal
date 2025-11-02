package com.Backend.Event.Service.ServiceImpl;

import com.Backend.Event.Dto.request.UserRequestDto;
import com.Backend.Event.Dto.response.UserResponseDto;
import com.Backend.Event.Model.Enum.UserRole;
import com.Backend.Event.Model.User;
import com.Backend.Event.Repository.UserRepository;
import com.Backend.Event.Service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public List<UserResponseDto> getAllUsers() {
        return userRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public UserResponseDto getUserById(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        return mapToDto(user);
    }

    @Override
    public UserResponseDto createUser(UserRequestDto dto) {
        // prevent duplicate email
        if (dto.getEmailAddress() != null && userRepository.existsByEmailAddress(dto.getEmailAddress())) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "Email already exists");
        }

        User user = new User();
        user.setFullName(dto.getFullName());
        user.setEmailAddress(dto.getEmailAddress());
        user.setLocation(dto.getLocation() == null ? "" : dto.getLocation());
        user.setProvider(com.Backend.Event.Model.Enum.AuthProvider.LOCAL);
        try {
            user.setRole(dto.getRole() == null ? UserRole.USER : UserRole.valueOf(dto.getRole()));
        } catch (Exception ex) {
            user.setRole(UserRole.USER);
        }
        user.setStatus(dto.getStatus());
        user.setPhotoUrl(dto.getPhotoUrl());
        user.setJoinedAt(LocalDate.now());

        User saved = userRepository.save(user);
        return mapToDto(saved);
    }

    @Override
    public UserResponseDto updateUser(Long id, UserRequestDto dto) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        // prevent changing email to one that already exists for another user
        if (dto.getEmailAddress() != null) {
            userRepository.findByEmailAddress(dto.getEmailAddress()).ifPresent(existing -> {
                if (!existing.getId().equals(id)) {
                    throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "Email already exists");
                }
            });
        }

        if (dto.getFullName() != null) user.setFullName(dto.getFullName());
        if (dto.getEmailAddress() != null) user.setEmailAddress(dto.getEmailAddress());
        if (dto.getLocation() != null) user.setLocation(dto.getLocation());
        if (dto.getRole() != null) {
            try { user.setRole(UserRole.valueOf(dto.getRole())); } catch (Exception ex) { /* ignore */ }
        }
        if (dto.getStatus() != null) user.setStatus(dto.getStatus());
        if (dto.getPhotoUrl() != null) user.setPhotoUrl(dto.getPhotoUrl());

        User saved = userRepository.save(user);
        return mapToDto(saved);
    }

    @Override
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) throw new RuntimeException("User not found");
        userRepository.deleteById(id);
    }

    private UserResponseDto mapToDto(User u) {
        return UserResponseDto.builder()
                .id(u.getId())
                .fullName(u.getFullName())
                .emailAddress(u.getEmailAddress())
                .role(u.getRole() == null ? null : u.getRole().name())
                .status(u.getStatus())
                .photoUrl(u.getPhotoUrl())
                .joinedAt(u.getJoinedAt() == null ? null : u.getJoinedAt().toString())
                .location(u.getLocation())
                .build();
    }
}
