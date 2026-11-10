package com.example.backend.model;

// Returned by signup and login; the frontend sends this as "Authorization: Bearer <token>"
public record AuthResponse(String token) {}
