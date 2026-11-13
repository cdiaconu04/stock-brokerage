package com.example.backend.model;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// Body of POST /api/orders in OrderController
public record PlaceOrderRequest(
        @NotNull
        OrderType type,

        // BUY / SELL
        @Size(max = 10)
        String ticker,
        
        @Positive
        @Digits(integer = 15, fraction = 4)
        BigDecimal shares,

        // DEPOSIT / WITHDRAW
        @Positive
        @Digits(integer = 15, fraction = 2)
        BigDecimal amount
) {}
