package com.example.backend.service;

import com.example.backend.model.FinnhubQuote;
import com.example.backend.model.Stock;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class StockService {
    // Free finnhub tier allows 60 calls/minute, so cap how many one request can use
    private static final int MAX_TICKERS = 20;

    private final RestClient finnhubClient;

    public StockService(RestClient finnhubClient) {
        this.finnhubClient = finnhubClient;
    }

    // Returns the current price for each ticker, if ticker is unknown, it's left out of the result
    public List<Stock> getStocks(List<String> tickers) {
        // Clean up tickers
        List<String> cleaned = tickers.stream()
                .map(t -> t.trim().toUpperCase(Locale.ROOT))
                .filter(t -> !t.isEmpty())
                .distinct()
                .toList();

        if (cleaned.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one ticker is required");
        }
        if (cleaned.size() > MAX_TICKERS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At most " + MAX_TICKERS + " tickers per request");
        }

        List<Stock> stocks = new ArrayList<>();
        
        for (String ticker : cleaned) {
            FinnhubQuote quote;

            // API call
            try {
                quote = finnhubClient.get()
                        .uri("/quote?symbol={symbol}", ticker)
                        .retrieve()
                        .body(FinnhubQuote.class);
                        
            } catch (HttpClientErrorException.TooManyRequests e) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Stock data rate limit reached, try again shortly");
            } catch (RestClientException e) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not fetch stock data");
            }

            if (quote == null || quote.isEmpty()) {
                continue;
            }

            Stock stock = new Stock();

            stock.setTicker(ticker);
            stock.setCurrentPrice(quote.currentPrice());
            stocks.add(stock);
        }

        return stocks;
    }
}
