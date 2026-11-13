package com.example.backend.repository;

import com.example.backend.model.Account;
import com.example.backend.model.Order;
import com.example.backend.model.OrderStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    // For the worker: the next batch of orders to process, oldest first
    // SELECT * FROM orders WHERE status = ? ORDER BY created_at LIMIT 100
    List<Order> findTop100ByStatusOrderByCreatedAtAsc(OrderStatus status);

    // For order history: one account's orders, newest first
    List<Order> findByAccountOrderByCreatedAtDesc(Account account);
}
