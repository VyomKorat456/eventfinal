package com.Backend.Event.Configuration;

import com.Backend.Event.Model.Enum.AuthProvider;
import com.Backend.Event.Model.Enum.UserRole;
import com.Backend.Event.Model.User;
import com.Backend.Event.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminConfig {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner initializeAdmin(UserRepository userRepository) {
        return args -> {
            // Create or update admin user
            if (!userRepository.existsByEmailAddress("admin@gmail.com")) {
                // Create admin user
                User adminUser = User.builder()
                        .fullName("Admin")
                        .emailAddress("admin@gmail.com")
                        .password(passwordEncoder.encode("admin123"))
                        .location("Admin Location")
                        .provider(AuthProvider.LOCAL)
                        .role(UserRole.ADMIN)
                        .build();

                // Save admin user
                userRepository.save(adminUser);
                System.out.println("Admin user created successfully!");
            } else {
                // Update existing admin: ensure role and password
                userRepository.findByEmailAddress("admin@gmail.com").ifPresent(user -> {
                    boolean changed = false;
                    if (user.getRole() == null || user.getRole() != UserRole.ADMIN) {
                        user.setRole(UserRole.ADMIN);
                        changed = true;
                    }
                    // Overwrite password to known admin password
                    user.setPassword(passwordEncoder.encode("admin123"));
                    changed = true;

                    if (changed) {
                        userRepository.save(user);
                        System.out.println("Admin user updated successfully!");
                    }
                });
            }
        };
    }
}