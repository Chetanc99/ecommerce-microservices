package com.ecommerce.order.dto;

import java.math.BigDecimal;

public record AdminOrderStatsResponse(
        long totalOrders,
        long pendingOrders,
        long confirmedOrders,
        long shippedOrders,
        long deliveredOrders,
        long cancelledOrders,
        long paymentFailedOrders,
        BigDecimal totalRevenue
) {
}
