package com.example.backend.controller;

import com.example.backend.model.Order;
import com.example.backend.model.OrderPage;
import com.example.backend.model.PlaceOrderRequest;
import com.example.backend.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(path = "api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // POST /api/orders  {"type":"BUY","ticker":"AAPL","shares":5}  or  {"type":"DEPOSIT","amount":1000}
    // 202 Accepted: the order is saved as PENDING and processed later
    @PostMapping
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Order placeOrder(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody PlaceOrderRequest request) {
        return orderService.placeOrder(jwt.getSubject(), request);
    }

    // GET /api/orders?page=0&size=20  newest first, size is capped at 100
    @GetMapping
    public OrderPage getOrders(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return orderService.getOrders(jwt.getSubject(), page, size);
    }

    // GET /api/orders/42
    @GetMapping("/{id}")
    public Order getOrder(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return orderService.getOrder(jwt.getSubject(), id);
    }
}
