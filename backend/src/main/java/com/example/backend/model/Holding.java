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
}
