package com.example.backend.model;

import java.math.BigDecimal;
import java.util.List;

// Body of GET /api/account
public record AccountResponse(
        BigDecimal cashBalance,
        List<Holding> holdings
) {}
