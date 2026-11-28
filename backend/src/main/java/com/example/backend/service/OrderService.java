package com.example.backend.service;

import com.example.backend.model.Account;
import com.example.backend.model.Holding;
import com.example.backend.model.Order;
import com.example.backend.model.OrderPage;
import com.example.backend.model.OrderStatus;
import com.example.backend.model.PlaceOrderRequest;
import com.example.backend.repository.OrderRepository;
import com.example.backend.repository.UserRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Slice;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Locale;

@Service
public class OrderService {
    private static final int MAX_PAGE_SIZE = 100;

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

    // One page of the logged-in user's orders, newest first
    public OrderPage getOrders(String email, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);

        Slice<Order> slice = orderRepository.findByAccountOrderByCreatedAtDescIdDesc(
                getAccount(email), PageRequest.of(safePage, safeSize));
        return new OrderPage(slice.getContent(), safePage, slice.hasNext());
    }

    // 404 if the order doesn't exist or belongs to someone else
    public Order getOrder(String email, Long id) {
        return orderRepository.findByIdAndAccount(id, getAccount(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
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
