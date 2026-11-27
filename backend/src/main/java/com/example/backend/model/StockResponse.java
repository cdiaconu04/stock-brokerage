package com.example.backend.model;

import java.math.BigDecimal;

// One item of GET /api/stock, change and changePercent are since yesterday's close
// changePercent is in percent units
public record StockResponse(
        String ticker,
        BigDecimal currentPrice,
        BigDecimal change,
        BigDecimal changePercent
) {}
