package com.ecommerce.order.controller;

import com.ecommerce.order.dto.AdminOrderAnalyticsResponse;
import com.ecommerce.order.dto.AdminOrderResponse;
import com.ecommerce.order.dto.AdminOrderStatsResponse;
import com.ecommerce.order.dto.PageResponse;
import com.ecommerce.order.dto.UpdateOrderStatusRequest;
import com.ecommerce.order.entity.OrderStatus;
import com.ecommerce.order.service.AdminOrderService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/orders/admin")
public class AdminOrderController {

    private final AdminOrderService adminOrderService;

    public AdminOrderController(AdminOrderService adminOrderService) {
        this.adminOrderService = adminOrderService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<AdminOrderResponse>> listOrders(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {

        return ResponseEntity.ok(adminOrderService.listOrders(
                query, status, userId, from, to, pageable));
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminOrderStatsResponse> stats() {
        return ResponseEntity.ok(adminOrderService.stats());
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminOrderAnalyticsResponse> analytics(
            @RequestParam(defaultValue = "14") int days) {

        return ResponseEntity.ok(adminOrderService.analytics(days));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<AdminOrderResponse> getOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(adminOrderService.getOrder(orderId));
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<AdminOrderResponse> updateStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        return ResponseEntity.ok(adminOrderService.updateStatus(orderId, request.status()));
    }
}
