package com.example.backend.service;

import com.example.backend.model.Account;
import com.example.backend.model.Order;
import com.example.backend.model.PlaceOrderRequest;
import com.example.backend.repository.OrderRepository;
import com.example.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    // Saves the order as PENDING, worker processes them later
    public Order placeOrder(String email, PlaceOrderRequest request) {
        Account account = getAccount(email);

        String ticker = null;
        switch (request.type()) {
            case BUY, SELL -> {
                if (request.ticker() == null || request.ticker().isBlank() || request.shares() == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "BUY and SELL orders need a ticker and shares");
                }
                if (request.amount() != null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "BUY and SELL orders don't take an amount");
                }
                ticker = request.ticker().trim().toUpperCase(Locale.ROOT);
            }
            case DEPOSIT, WITHDRAW -> {
                if (request.amount() == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "DEPOSIT and WITHDRAW orders need an amount");
                }
                if (request.ticker() != null || request.shares() != null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "DEPOSIT and WITHDRAW orders don't take a ticker or shares");
                }
            }
        }

        Order order = new Order();
        order.place(account, request.type(), ticker, request.shares(), request.amount());
        return orderRepository.save(order);
    }

    // logged-in user's orders, newest first
    public List<Order> getOrders(String email) {
        return orderRepository.findByAccountOrderByCreatedAtDesc(getAccount(email));
    }

    // email comes from the JWT, so users can only ever reach their own account
    private Account getAccount(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User no longer exists"))
                .getAccount();
    }
}
