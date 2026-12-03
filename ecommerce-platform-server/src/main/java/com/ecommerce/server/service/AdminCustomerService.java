package com.ecommerce.server.service;

import com.ecommerce.server.dto.AdminCustomerResponse;
import com.ecommerce.server.dto.AdminCustomerStatsResponse;
import com.ecommerce.server.dto.PageResponse;
import com.ecommerce.server.entity.User;
import com.ecommerce.server.exception.UserNotFoundException;
import com.ecommerce.server.repository.UserRepository;

import jakarta.persistence.criteria.Predicate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdminCustomerService {

    private static final String CUSTOMER_ROLE = "USER";
    private static final String ADMIN_ROLE = "ADMIN";

    private final UserRepository userRepository;

    public AdminCustomerService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public PageResponse<AdminCustomerResponse> listCustomers(String query, Pageable pageable) {

        Specification<User> specification = (root, criteriaQuery, builder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(builder.equal(root.get("role"), CUSTOMER_ROLE));

            if (StringUtils.hasText(query)) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("name")), pattern),
                        builder.like(builder.lower(root.get("email")), pattern)
                ));
            }

            return builder.and(predicates.toArray(Predicate[]::new));
        };

        Page<User> users = userRepository.findAll(specification, pageable);
        return PageResponse.from(users, this::toResponse);
    }

    public AdminCustomerResponse getCustomer(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        return toResponse(user);
    }

    public AdminCustomerStatsResponse stats() {
        return new AdminCustomerStatsResponse(
                userRepository.countByRole(CUSTOMER_ROLE),
                userRepository.countByRole(ADMIN_ROLE),
                userRepository.countByRoleAndCreatedAtGreaterThanEqual(
                        CUSTOMER_ROLE,
                        LocalDate.now().withDayOfMonth(1).atStartOfDay()
                )
        );
    }

    private AdminCustomerResponse toResponse(User user) {
        // The existing auth schema has no disabled/locked column. All registered
        // accounts are therefore login-capable and are reported as active.
        return new AdminCustomerResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                true,
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
