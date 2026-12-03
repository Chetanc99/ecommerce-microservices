package com.ecommerce.server.dto;

public record AdminCustomerStatsResponse(
        long totalCustomers,
        long adminAccounts,
        long newCustomersThisMonth
) {
}
