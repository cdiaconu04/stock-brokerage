package com.example.backend.repository;

import com.example.backend.model.Account;
import com.example.backend.model.Order;
import com.example.backend.model.OrderStatus;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    // For the worker: the next batch of orders to process, oldest first
    // SELECT * FROM orders WHERE status = ? ORDER BY created_at LIMIT 100
    List<Order> findTop100ByStatusOrderByCreatedAtAsc(OrderStatus status);

    // For order history: one page of an account's orders, newest first
    // Slice instead of Page skips the extra COUNT query, we only need to know if there's a next page
    Slice<Order> findByAccountOrderByCreatedAtDescIdDesc(Account account, Pageable pageable);

    // Only finds the order if it belongs to this account
    Optional<Order> findByIdAndAccount(Long id, Account account);
}
