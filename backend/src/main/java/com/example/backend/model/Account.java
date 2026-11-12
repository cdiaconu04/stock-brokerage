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

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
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

    private Holding[] holdings;

    private TradeRecord[] tradeHistory;

	// Functions

	public Long getId() { return this.id; }
	public void setId(Long id) { this.id = id; }

	public BigDecimal getCashBalance() { return this.cashBalance; }
	public void setCashBalance(BigDecimal cashBalance) { this.cashBalance = cashBalance; }

	public Holding[] getHoldings() { return this.holdings; }
	public void setHoldings(Holding[] holdings) { this.holdings = holdings; }

	public TradeRecord[] getTradeHistory() { return this.tradeHistory; }
	public void setTradeHistory(TradeRecord[] tradeHistory) { this.tradeHistory = tradeHistory; }

	public void register() {
		this.cashBalance = BigDecimal.ZERO;
		this.holdings = new Holding[0];
		this.tradeHistory = new TradeRecord[0];
	}

	public BigDecimal getTotalBalance() {
		return BigDecimal.ZERO;
	}
}

