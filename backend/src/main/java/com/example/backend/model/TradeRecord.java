package com.example.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "trade_records")
public class TradeRecord {
    @Id
    @SequenceGenerator(
        name = "trade_record_sequence",
        sequenceName = "trade_record_sequence",
        allocationSize = 1
    )
    @GeneratedValue(
        strategy = GenerationType.SEQUENCE,
        generator = "trade_record_sequence"
    )
    private Long id;

    public String ticker;

    @Column(precision = 19, scale = 4)
    public BigDecimal price;

    public LocalDateTime tradeDate;

    // The account_id column on the trade_records table
    @ManyToOne
    @JoinColumn(name = "account_id")
    private Account account;

    // Functions

    public Long getId() { return this.id; }
    public void setId(Long id) { this.id = id; }

    public String getTicker() { return this.ticker; }
    public void setTicker(String ticker) { this.ticker = ticker; }

    public BigDecimal getPrice() { return this.price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public LocalDateTime getTradeDate() { return this.tradeDate; }
    public void setTradeDate(LocalDateTime tradeDate) { this.tradeDate = tradeDate; }

    
    @JsonIgnore
    public Account getAccount() { return this.account; }
    public void setAccount(Account account) { this.account = account; }
}
