package com.example.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class FinnhubConfig {

    // HTTP client for Finnhub API, with the base URL and API key already set
    @Bean
    public RestClient finnhubClient(
            RestClient.Builder builder,
            @Value("${FINNHUB_API_KEY}") String apiKey) {
        return builder
                .baseUrl("https://finnhub.io/api/v1")
                .defaultHeader("X-Finnhub-Token", apiKey)
                .build();
    }
}
