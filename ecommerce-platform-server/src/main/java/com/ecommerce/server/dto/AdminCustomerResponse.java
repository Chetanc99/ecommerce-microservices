package com.ecommerce.server.dto;

import java.time.LocalDateTime;

public record AdminCustomerResponse(
        Long id,
        String name,
        String email,
        String role,
        boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
