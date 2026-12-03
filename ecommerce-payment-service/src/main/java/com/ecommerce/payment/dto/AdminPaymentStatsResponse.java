package com.ecommerce.payment.dto;

import java.math.BigDecimal;

public record AdminPaymentStatsResponse(
        long totalPayments,
        long successfulPayments,
        long pendingPayments,
        long failedPayments,
        BigDecimal successfulRevenue,
        boolean refundsSupported
) {
}
