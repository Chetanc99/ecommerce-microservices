package com.ecommerce.payment.dto;

import java.util.List;

public record AdminPaymentAnalyticsResponse(
        List<PaymentDailyPointResponse> revenueByDay
) {
}
