package com.example.backend.model;

import java.util.List;

// Response of GET /api/orders
public record OrderPage(List<Order> orders, int page, boolean hasMore) {}
