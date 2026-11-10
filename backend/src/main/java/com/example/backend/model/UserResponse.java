package com.example.backend.model;

import java.time.LocalDate;

// Public view of a User, so the entity (and its password hash) is never sent to clients
public record UserResponse(Long id, String name, String email, Role role, LocalDate createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getCreatedAt());
    }
}
