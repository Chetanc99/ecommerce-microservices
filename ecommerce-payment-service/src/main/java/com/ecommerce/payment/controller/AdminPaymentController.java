package com.ecommerce.payment.controller;

import com.ecommerce.payment.dto.AdminPaymentAnalyticsResponse;
import com.ecommerce.payment.dto.AdminPaymentResponse;
import com.ecommerce.payment.dto.AdminPaymentStatsResponse;
import com.ecommerce.payment.dto.PageResponse;
import com.ecommerce.payment.entity.PaymentStatus;
import com.ecommerce.payment.service.AdminPaymentService;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/payments/admin")
public class AdminPaymentController {

    private final AdminPaymentService adminPaymentService;

    public AdminPaymentController(AdminPaymentService adminPaymentService) {
        this.adminPaymentService = adminPaymentService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<AdminPaymentResponse>> listPayments(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) PaymentStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {

        return ResponseEntity.ok(adminPaymentService.listPayments(
                query, status, from, to, pageable));
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminPaymentStatsResponse> stats() {
        return ResponseEntity.ok(adminPaymentService.stats());
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminPaymentAnalyticsResponse> analytics(
            @RequestParam(defaultValue = "14") int days) {

        return ResponseEntity.ok(adminPaymentService.analytics(days));
    }

    @GetMapping("/{paymentId}")
    public ResponseEntity<AdminPaymentResponse> getPayment(@PathVariable Long paymentId) {
        return ResponseEntity.ok(adminPaymentService.getPayment(paymentId));
    }
}
