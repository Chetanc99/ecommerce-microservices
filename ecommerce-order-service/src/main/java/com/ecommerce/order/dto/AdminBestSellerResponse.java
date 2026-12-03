package com.ecommerce.order.dto;

import java.math.BigDecimal;

public record AdminBestSellerResponse(
        Long productId,
        String productName,
        long quantitySold,
        BigDecimal revenue
) {
}
