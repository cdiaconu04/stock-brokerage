package com.example.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
public class User implements UserDetails {
    @Id
	@SequenceGenerator(
		name = "user_sequence",
		sequenceName = "user_sequence",
		allocationSize = 1
	)
	@GeneratedValue(
		strategy = GenerationType.SEQUENCE,
		generator = "user_sequence"
	)
    private Long id;
    
    private String name;
    @Column(unique = true, nullable = false)
    private String email;
    private String hashedPassword;

    @Enumerated(EnumType.STRING)
    public Role role;

    public LocalDate createdAt;

    // No arg constructor
    public User() {}

    // Everything constructor
    public User(Long id, String name, String email, String hashedPassword, Role role, LocalDate createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.hashedPassword = hashedPassword;
        this.role = role;
        this.createdAt = createdAt;
    }

    // No id constructor
    public User(String name, String email, String hashedPassword, Role role, LocalDate createdAt) {
        this.name = name;
        this.email = email;
        this.hashedPassword = hashedPassword;
        this.role = role;
        this.createdAt = createdAt;
    }

    public Long getId() { return this.id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return this.name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return this.email; }
    public void setEmail(String email) { this.email = email; }

    @JsonIgnore
    public String getHashedPassword() { return this.hashedPassword; }
    public void setHashedPassword(String hashedPassword) { this.hashedPassword = hashedPassword; }

    public Role getRole() { return this.role; }
    public void setRole(Role role) { this.role = role; }

    public LocalDate getCreatedAt() { return this.createdAt; }
    public void setCreatedAt(LocalDate createdAt) { this.createdAt = createdAt; }
    
    public void register(String name, String email, String hashedPassword) {
        this.name = name;
        this.email = email;
        this.hashedPassword = hashedPassword;
        this.role = Role.USER;
        this.createdAt = LocalDate.now();
    }

    // Users log in with their email
    @Override
    @JsonIgnore
    public String getUsername() { return this.email; }

    @Override
    @JsonIgnore
    public String getPassword() { return this.hashedPassword; }

    // ROLE_ prefix so hasRole("ADMIN") etc. work
    @Override
    @JsonIgnore
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + this.role.name()));
    }
}