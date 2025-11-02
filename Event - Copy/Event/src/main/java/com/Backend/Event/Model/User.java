package com.Backend.Event.Model;

import com.Backend.Event.Model.Enum.AuthProvider;
import com.Backend.Event.Model.Enum.UserRole;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;

/**
 * Entity representing a user in the system.
 * - Stores all users whether registered via LOCAL signup or GOOGLE login.
 * - Fields include basic info, encoded password, and provider type.
 */
@Entity
@Table(name = "users") // PostgreSQL table name
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // Primary key

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "email_address", nullable = false, unique = true)
    private String emailAddress;

    @Column(name = "password") // Nullable for Google login users
    private String password;

    @Column(name = "location", nullable = false)
    private String location;

    @Column(name = "provider", nullable = false)
    @Enumerated(EnumType.STRING)
    private AuthProvider provider; // LOCAL or GOOGLE
    @Column(name = "role", nullable = true)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private UserRole role = UserRole.USER; // Default role is USER

    // Optional profile photo URL (can be null)
    @Column(name = "photo_url")
    private String photoUrl;

    // Account status (Active/Inactive)
    @Column(name = "status")
    private String status;

    // Joined date for display
    @Column(name = "joined_at")
    private LocalDate joinedAt;
}
