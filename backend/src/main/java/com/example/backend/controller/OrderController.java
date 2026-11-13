package com.example.backend.controller;

import com.example.backend.model.Order;
import com.example.backend.model.PlaceOrderRequest;
import com.example.backend.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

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

    // GET /api/orders
    @GetMapping
    public List<Order> getOrders(@AuthenticationPrincipal Jwt jwt) {
        return orderService.getOrders(jwt.getSubject());
    }
}
