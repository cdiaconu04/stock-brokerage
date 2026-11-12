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
import java.math.RoundingMode;

@Entity
@Table(name = "holdings")
public class Holding {
    @Id
	@SequenceGenerator(
		name = "holding_sequence",
		sequenceName = "holding_sequence",
		allocationSize = 1
	)
	@GeneratedValue(
		strategy = GenerationType.SEQUENCE,
		generator = "holding_sequence"
	)
    private Long id;

    private String ticker;

    @Column(precision = 19, scale = 4)
    private BigDecimal averagePrice;

    // Needed to calculate averagePrice
    @Column(precision = 19, scale = 4)
    private BigDecimal shares;

    // The account_id column on the holdings table
    @ManyToOne
    @JoinColumn(name = "account_id")
    private Account account;

    // Functions

    public Holding() {}

    public Long getId() { return this.id; }
    public void setId(Long id) { this.id = id; }

    public String getTicker() { return this.ticker; }
    public void setTicker(String ticker) { this.ticker = ticker; }

    public BigDecimal getAveragePrice() { return this.averagePrice; }
    public void setAveragePrice(BigDecimal averagePrice) { this.averagePrice = averagePrice; }

    public BigDecimal getShares() { return this.shares; }
    public void setShares(BigDecimal shares) { this.shares = shares; }

    @JsonIgnore
    public Account getAccount() { return this.account; }
    public void setAccount(Account account) { this.account = account; }

    public void createHolding(String ticker, BigDecimal shares, BigDecimal price) {
        this.ticker = ticker;
        this.shares = shares;
        this.averagePrice = price;
    }

    // Buy more of an already held stock
    public void addShares(BigDecimal newShares, BigDecimal price) {
        BigDecimal oldCost = this.averagePrice.multiply(this.shares);
        BigDecimal newCost = price.multiply(newShares);
        BigDecimal totalShares = this.shares.add(newShares);

        this.averagePrice = oldCost.add(newCost).divide(totalShares, 4, RoundingMode.HALF_UP);
        this.shares = totalShares;
    }

    // Sell some of a held stock
    public void removeShares(BigDecimal sharesToRemove) {
        if (sharesToRemove.signum() <= 0) {
            throw new IllegalArgumentException("Shares to remove must be positive");
        }
        if (sharesToRemove.compareTo(this.shares) > 0) {
            throw new IllegalArgumentException("Cannot remove more shares than are held");
        }

        this.shares = this.shares.subtract(sharesToRemove);
    }
}
