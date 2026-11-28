package com.example.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
// Indexes so the worker can find PENDING orders, and order history can find one account's orders, without scanning the whole table
@Table(name = "orders", indexes = {
        @Index(columnList = "status, createdAt"),
        @Index(columnList = "account_id, createdAt")
})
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

    // BUY / SELL only
    private String ticker;

    // BUY / SELL only
    @Column(precision = 19, scale = 4)
    private BigDecimal shares;

    // DEPOSIT / WITHDRAW only
    @Column(precision = 19, scale = 4)
    private BigDecimal amount;

    // Price per share the BUY/SELL actually filled at, set by the worker
    @Column(precision = 19, scale = 4)
    private BigDecimal fillPrice;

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

    public String getTicker() { return this.ticker; }
    public void setTicker(String ticker) { this.ticker = ticker; }

    public BigDecimal getShares() { return this.shares; }
    public void setShares(BigDecimal shares) { this.shares = shares; }

    public BigDecimal getAmount() { return this.amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public BigDecimal getFillPrice() { return this.fillPrice; }
    public void setFillPrice(BigDecimal fillPrice) { this.fillPrice = fillPrice; }

    public LocalDateTime getCreatedAt() { return this.createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getFilledAt() { return this.filledAt; }
    public void setFilledAt(LocalDateTime filledAt) { this.filledAt = filledAt; }

    public String getRejectReason() { return this.rejectReason; }
    public void setRejectReason(String rejectReason) { this.rejectReason = rejectReason; }

    public OrderStatus getStatus() { return this.status; }
    public void setStatus(OrderStatus status) { this.status = status; }

    // New orders start as PENDING, worker fills or rejects it later
    public void place(Account account, OrderType type, String ticker, BigDecimal shares, BigDecimal amount) {
        this.account = account;
        this.type = type;
        this.ticker = ticker;
        this.shares = shares;
        this.amount = amount;
        this.status = OrderStatus.PENDING;
        this.createdAt = LocalDateTime.now();
    }
}
