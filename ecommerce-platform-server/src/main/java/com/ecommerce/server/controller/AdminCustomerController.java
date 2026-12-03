package com.ecommerce.server.controller;

import com.ecommerce.server.dto.AdminCustomerResponse;
import com.ecommerce.server.dto.AdminCustomerStatsResponse;
import com.ecommerce.server.dto.PageResponse;
import com.ecommerce.server.service.AdminCustomerService;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/admin")
public class AdminCustomerController {

    private final AdminCustomerService adminCustomerService;

    public AdminCustomerController(AdminCustomerService adminCustomerService) {
        this.adminCustomerService = adminCustomerService;
    }

    @GetMapping("/customers")
    public ResponseEntity<PageResponse<AdminCustomerResponse>> listCustomers(
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {

        return ResponseEntity.ok(adminCustomerService.listCustomers(query, pageable));
    }

    @GetMapping("/customers/{userId}")
    public ResponseEntity<AdminCustomerResponse> getCustomer(@PathVariable Long userId) {
        return ResponseEntity.ok(adminCustomerService.getCustomer(userId));
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminCustomerStatsResponse> stats() {
        return ResponseEntity.ok(adminCustomerService.stats());
    }
}
