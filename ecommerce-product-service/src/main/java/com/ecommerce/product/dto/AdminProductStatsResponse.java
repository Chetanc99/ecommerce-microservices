package com.ecommerce.product.dto;

import java.util.List;

public record AdminProductStatsResponse(
        long totalProducts,
        long lowStockProducts,
        long outOfStockProducts,
        long totalCategories,
        List<ProductFacetCountResponse> categories,
        List<ProductFacetCountResponse> brands
) {
}
