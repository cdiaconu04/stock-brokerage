package com.example.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "stocks")
public class Stock {
    // Fields
    @Id
    @SequenceGenerator(
        name = "stock_sequence",
        sequenceName = "stock_sequence",
        allocationSize = 1
    )
    @GeneratedValue(
        strategy = GenerationType.SEQUENCE,
        generator = "stock_sequence"
    )
    private Long id;

    // One row per ticker
    @Column(unique = true, nullable = false)
    private String ticker;

    @Column(precision = 19, scale = 4)
    private BigDecimal currentPrice;

    // Functions

    public Stock() {}

    public Long getId() { return this.id; }
    public void setId(Long id) { this.id = id; }

    public String getTicker() { return this.ticker; }
    public void setTicker(String ticker) { this.ticker = ticker; }

    public BigDecimal getCurrentPrice() { return this.currentPrice; }
    public void setCurrentPrice(BigDecimal currentPrice) { this.currentPrice = currentPrice; }
}
