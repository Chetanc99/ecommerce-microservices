package com.ecommerce.payment.dto;

import java.math.BigDecimal;

public record PaymentDailyPointResponse(
        String date,
        long payments,
        BigDecimal amount
) {
}
