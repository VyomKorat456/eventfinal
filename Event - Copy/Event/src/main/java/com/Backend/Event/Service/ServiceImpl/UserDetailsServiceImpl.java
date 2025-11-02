package com.Backend.Event.Service.ServiceImpl;

import com.Backend.Event.Model.User;
import com.Backend.Event.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Implementation of Spring Security's UserDetailsService
 * - Loads user details from database
 * - Used by JWT filter for authentication
 */
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmailAddress(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        // Get role and create proper authority
        String role = "ROLE_USER";  // default role
        if (user.getRole() != null) {
            role = "ROLE_" + user.getRole().name();
        }

        return org.springframework.security.core.userdetails.User.builder()
            .username(user.getEmailAddress())
            .password(user.getPassword() != null ? user.getPassword() : "")
            .authorities(new SimpleGrantedAuthority(role))
            .accountExpired(false)
            .accountLocked(false)
            .credentialsExpired(false)
            .disabled(false)
            .build();
    }
}
