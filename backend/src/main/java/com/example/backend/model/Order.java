package com.example.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
public class Order {
    // Fields
    @Id
	@SequenceGenerator(
		name = "order_sequence",
		sequenceName = "order_sequence",
		allocationSize = 1
	)
	@GeneratedValue(
		strategy = GenerationType.SEQUENCE,
		generator = "order_sequence"
	)
    private Long id;

    @Enumerated(EnumType.STRING)
    private OrderType type;

    // account_id
    @ManyToOne
    @JoinColumn(name = "account_id")
    private Account account;

    private LocalDateTime createdAt;
    private LocalDateTime filledAt;
    private String rejectReason;

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    // Functions

    public Order() {}

    public Long getId() { return this.id; }
    public void setId(Long id) { this.id = id; }

    public OrderType getType() { return this.type; }
    public void setType(OrderType type) { this.type = type; }

    // Not included in Order JSON responses
    @JsonIgnore
    public Account getAccount() { return this.account; }
    public void setAccount(Account account) { this.account = account; }

    public LocalDateTime getCreatedAt() { return this.createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getFilledAt() { return this.filledAt; }
    public void setFilledAt(LocalDateTime filledAt) { this.filledAt = filledAt; }

    public String getRejectReason() { return this.rejectReason; }
    public void setRejectReason(String rejectReason) { this.rejectReason = rejectReason; }

    public OrderStatus getStatus() { return this.status; }
    public void setStatus(OrderStatus status) { this.status = status; }
}
