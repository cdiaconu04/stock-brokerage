package com.example.backend.controller;

import com.example.backend.model.AccountResponse;
import com.example.backend.service.AccountService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(path = "api/account")
public class AccountController {
    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    // GET /api/account, logged in user's cash and holdings
    @GetMapping
    public AccountResponse getAccount(@AuthenticationPrincipal Jwt jwt) {
        return accountService.getAccount(jwt.getSubject());
    }
}
