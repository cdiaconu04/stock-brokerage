package com.example.backend.controller;

import com.example.backend.model.StockResponse;
import com.example.backend.service.StockService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(path = "api/stock")
public class StockController {
    private final StockService stockService;

    @Autowired
    public StockController(StockService stockService) {
        this.stockService = stockService;
    }

    // GET /api/stock?tickers=AAPL,MSFT,ETC
    @GetMapping
    public List<StockResponse> getStocks(@RequestParam List<String> tickers) {
        return stockService.getStocks(tickers);
    }
}
