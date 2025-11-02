package com.Backend.Event.Repository;

import com.Backend.Event.Model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository (DAO) for User entity.
 * Provides CRUD operations and custom finder methods.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Check if a user exists by email
    boolean existsByEmailAddress(String emailAddress);

    // Find a user by email
    Optional<User> findByEmailAddress(String emailAddress);
}
