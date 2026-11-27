package com.medassistai.backend.dto;

import com.medassistai.backend.entity.User;

import java.time.LocalDateTime;

// Never expose the User entity directly: it contains the password hash.
public record UserResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String role,
        boolean blocked,
        LocalDateTime createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole(),
                user.isBlocked(),
                user.getCreatedAt()
        );
    }
}