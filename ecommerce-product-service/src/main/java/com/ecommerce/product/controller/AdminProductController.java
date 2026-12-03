package com.ecommerce.product.controller;

import com.ecommerce.product.dto.AdminProductStatsResponse;
import com.ecommerce.product.dto.PageResponse;
import com.ecommerce.product.dto.ProductResponse;
import com.ecommerce.product.service.AdminProductService;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products/admin")
public class AdminProductController {

    private final AdminProductService adminProductService;

    public AdminProductController(AdminProductService adminProductService) {
        this.adminProductService = adminProductService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<ProductResponse>> listProducts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Boolean lowStock,
            @RequestParam(required = false) Boolean outOfStock,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {

        return ResponseEntity.ok(adminProductService.listProducts(
                query, category, brand, lowStock, outOfStock, pageable));
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminProductStatsResponse> stats() {
        return ResponseEntity.ok(adminProductService.stats());
    }
}
