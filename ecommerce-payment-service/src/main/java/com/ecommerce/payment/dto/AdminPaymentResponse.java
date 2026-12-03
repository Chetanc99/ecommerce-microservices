package com.ecommerce.payment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AdminPaymentResponse(
        Long id,
        Long orderId,
        Long userId,
        String userEmail,
        BigDecimal amount,
        String currency,
        String status,
        String razorpayOrderId,
        String razorpayPaymentId,
        String failureReason,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
