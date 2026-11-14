package com.example.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.math.BigDecimal;

// Response class from Finnhub's GET /quote?symbol=TICKER
// Map finnhub's 1 letter field names to something readable
@JsonIgnoreProperties(ignoreUnknown = true)
public record FinnhubQuote(
    @JsonProperty("c") BigDecimal currentPrice,
    @JsonProperty("d") BigDecimal change,
    @JsonProperty("dp") BigDecimal changePercent,
    @JsonProperty("h") BigDecimal high,
    @JsonProperty("l") BigDecimal low,
    @JsonProperty("o") BigDecimal open,
    @JsonProperty("pc") BigDecimal previousClose
) {
    // Finnhub returns all zeros instead of an error for tickers it doesn't know
    public boolean isEmpty() {
        return currentPrice == null || currentPrice.signum() == 0;
    }
}
