package com.ecommerce.order.dto;

import java.util.List;

public record AdminOrderAnalyticsResponse(
        List<AdminSalesPointResponse> salesOverview,
        List<AdminBestSellerResponse> bestSelling
) {
}
