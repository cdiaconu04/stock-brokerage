package com.example.backend.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "accounts")
public class Account {
    @Id
	@SequenceGenerator(
		name = "account_sequence",
		sequenceName = "account_sequence",
		allocationSize = 1
	)
	@GeneratedValue(
		strategy = GenerationType.SEQUENCE,
		generator = "account_sequence"
	)
    private Long id;

    private BigDecimal cashBalance;

    @OneToMany(mappedBy = "account", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Holding> holdings = new ArrayList<>();

    @OneToMany(mappedBy = "account", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TradeRecord> tradeHistory = new ArrayList<>();

	// Functions

	public Long getId() { return this.id; }
	public void setId(Long id) { this.id = id; }

	public BigDecimal getCashBalance() { return this.cashBalance; }
	public void setCashBalance(BigDecimal cashBalance) { this.cashBalance = cashBalance; }

	public List<Holding> getHoldings() { return this.holdings; }
	public void setHoldings(List<Holding> holdings) { this.holdings = holdings; }

	public List<TradeRecord> getTradeHistory() { return this.tradeHistory; }
	public void setTradeHistory(List<TradeRecord> tradeHistory) { this.tradeHistory = tradeHistory; }

	// holdings and tradeHistory already start empty (initialized above)
	public void register() {
		this.cashBalance = BigDecimal.ZERO;
	}

	public BigDecimal getTotalBalance() {
		return BigDecimal.ZERO;
	}

	public void deposit(BigDecimal amount) {
		this.cashBalance = this.cashBalance.add(amount);
	}

	public void withdraw(BigDecimal amount) {
		if (this.cashBalance.compareTo(amount) < 0) {
			throw new IllegalStateException("Insufficient cash");
		}
		
		this.cashBalance = this.cashBalance.subtract(amount);
	}

	public Holding findHolding(String ticker) {
		for (Holding holding : this.holdings) {
			if (holding.getTicker().equals(ticker)) {
				return holding;
			}
		}

		// Null if Account doesn't hold this stock
		return null;
	}

	public void addHolding(String ticker, BigDecimal shares, BigDecimal price) {
		Holding holding = new Holding();

		holding.createHolding(ticker, shares, price);
		holding.setAccount(this);

		this.holdings.add(holding);
	}
}
