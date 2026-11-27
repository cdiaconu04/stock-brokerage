package com.example.backend.service;

import com.example.backend.model.FinnhubQuote;
import com.example.backend.model.Order;
import com.example.backend.model.OrderStatus;
import com.example.backend.model.OrderType;
import com.example.backend.repository.OrderRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

// Background worker, fills pending orders every 5 seconds
@Component
public class OrderProcessor {
    private static final Logger log = LoggerFactory.getLogger(OrderProcessor.class);

    private final OrderRepository orderRepository;
    private final StockService stockService;
    private final OrderService orderService;

    public OrderProcessor(OrderRepository orderRepository, StockService stockService, OrderService orderService) {
        this.orderRepository = orderRepository;
        this.stockService = stockService;
        this.orderService = orderService;
    }

    // 5 second delay between function runs
    @Scheduled(fixedDelay = 5000)
    public void processPendingOrders() {
        List<Order> orders = orderRepository.findTop100ByStatusOrderByCreatedAtAsc(OrderStatus.PENDING);

        if (orders.isEmpty()) {
            return;
        }

        List<String> tickers = orders.stream()
                .filter(o -> isTrade(o))
                .map(Order::getTicker)
                .distinct()
                .toList();

        Map<String, FinnhubQuote> prices = null;

        if (!tickers.isEmpty()) {
            try {
                prices = stockService.getPrices(tickers);
            } catch (ResponseStatusException e) {
                log.warn("Could not fetch prices, skipping trades this run: {}", e.getReason());
            }
        }

        for (Order order : orders) {
            BigDecimal price = null;

            if (isTrade(order)) {
                if (prices == null) {
                    continue;
                }

                FinnhubQuote quote = prices.get(order.getTicker());
                price = quote == null ? null : quote.currentPrice();
            }

            // So that one failed order doesn't stop the rest from being processed
            try {
                orderService.processOrder(order.getId(), price);
            } catch (RuntimeException e) {
                log.error("Failed to process order {}", order.getId(), e);
            }
        }
    }

    private boolean isTrade(Order order) {
        return order.getType() == OrderType.BUY || order.getType() == OrderType.SELL;
    }
}
