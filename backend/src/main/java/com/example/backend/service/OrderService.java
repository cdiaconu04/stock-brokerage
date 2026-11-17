package com.example.backend.service;

import com.example.backend.model.Account;
import com.example.backend.model.Holding;
import com.example.backend.model.Order;
import com.example.backend.model.OrderStatus;
import com.example.backend.model.PlaceOrderRequest;
import com.example.backend.repository.OrderRepository;
import com.example.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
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

    // Fills or rejects one pending order, price is null for DEPOSIT/WITHDRAW
    @Transactional
    public void processOrder(Long orderId, BigDecimal price) {
        // Re-load inside the transaction so changes are saved on commit
        Order order = orderRepository.findById(orderId).orElse(null);

        if (order == null || order.getStatus() != OrderStatus.PENDING) {
            return;
        }

        Account account = order.getAccount();

        // Each case checks before changing anything, so a reject leaves the account untouched
        try {
            switch (order.getType()) {
                case DEPOSIT -> account.deposit(order.getAmount());
                case WITHDRAW -> account.withdraw(order.getAmount());

                case BUY -> {
                    if (price == null) {
                        throw new IllegalStateException("Unknown ticker");
                    }

                    BigDecimal cost = price.multiply(order.getShares()).setScale(2, RoundingMode.HALF_UP);
                    account.withdraw(cost);

                    Holding holding = account.findHolding(order.getTicker());

                    if (holding == null) {
                        account.addHolding(order.getTicker(), order.getShares(), price);
                    } else {
                        holding.addShares(order.getShares(), price);
                    }
                }

                case SELL -> {
                    if (price == null) {
                        throw new IllegalStateException("Unknown ticker");
                    }

                    Holding holding = account.findHolding(order.getTicker());

                    if (holding == null) {
                        throw new IllegalStateException("No shares of " + order.getTicker() + " held");
                    }

                    holding.removeShares(order.getShares());
                    account.deposit(price.multiply(order.getShares()).setScale(2, RoundingMode.HALF_UP));

                    // Delete holding if 0 shares
                    if (holding.getShares().signum() == 0) {
                        account.getHoldings().remove(holding);
                    }
                }
            }
        } catch (IllegalStateException | IllegalArgumentException e) {
            order.setStatus(OrderStatus.REJECTED);
            order.setRejectReason(e.getMessage());

            return;
        }

        order.setStatus(OrderStatus.FILLED);
        order.setFillPrice(price);
        order.setFilledAt(LocalDateTime.now());
    }

    // email comes from the JWT, so users can only ever reach their own account
    private Account getAccount(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User no longer exists"))
                .getAccount();
    }
}
