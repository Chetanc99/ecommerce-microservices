package com.ecommerce.order.dto;

import java.math.BigDecimal;

public record AdminSalesPointResponse(
        String date,
        long orders,
        BigDecimal revenue
) {
}
