package com.example.backend.service;

import org.springframework.beans.factory.annotation.Autowired;

import com.example.backend.model.Account;
import com.example.backend.repository.AccountRepository;

public class AccountService {
    private final AccountRepository accountRepository;

    @Autowired
    public AccountService(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }
}
