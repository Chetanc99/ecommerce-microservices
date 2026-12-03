package com.ecommerce.payment.service;

import com.ecommerce.payment.dto.AdminPaymentAnalyticsResponse;
import com.ecommerce.payment.dto.AdminPaymentResponse;
import com.ecommerce.payment.dto.AdminPaymentStatsResponse;
import com.ecommerce.payment.dto.PageResponse;
import com.ecommerce.payment.dto.PaymentDailyPointResponse;
import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.entity.PaymentStatus;
import com.ecommerce.payment.exception.PaymentNotFoundException;
import com.ecommerce.payment.repository.PaymentRepository;

import jakarta.persistence.criteria.Predicate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class AdminPaymentService {

    private static final Set<PaymentStatus> PENDING_STATUSES =
            Set.of(PaymentStatus.CREATED, PaymentStatus.PENDING);

    private final PaymentRepository paymentRepository;

    public AdminPaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public PageResponse<AdminPaymentResponse> listPayments(
            String query,
            PaymentStatus status,
            LocalDate from,
            LocalDate to,
            Pageable pageable) {

        Specification<Payment> specification = (root, criteriaQuery, builder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(query)) {
                String trimmed = query.trim();
                String pattern = "%" + trimmed.toLowerCase() + "%";
                List<Predicate> matches = new ArrayList<>();
                matches.add(builder.like(builder.lower(root.get("userEmail")), pattern));
                matches.add(builder.like(builder.lower(root.get("razorpayOrderId")), pattern));
                matches.add(builder.like(builder.lower(root.get("razorpayPaymentId")), pattern));

                try {
                    Long numeric = Long.valueOf(trimmed);
                    matches.add(builder.equal(root.get("id"), numeric));
                    matches.add(builder.equal(root.get("orderId"), numeric));
                } catch (NumberFormatException ignored) {
                    // Alphanumeric Razorpay references are handled by the LIKE predicates.
                }

                predicates.add(builder.or(matches.toArray(Predicate[]::new)));
            }

            if (status != null) {
                predicates.add(builder.equal(root.get("status"), status));
            }

            if (from != null) {
                predicates.add(builder.greaterThanOrEqualTo(
                        root.get("createdAt"), from.atStartOfDay()));
            }

            if (to != null) {
                predicates.add(builder.lessThan(
                        root.get("createdAt"), to.plusDays(1).atStartOfDay()));
            }

            return builder.and(predicates.toArray(Predicate[]::new));
        };

        Page<Payment> payments = paymentRepository.findAll(specification, pageable);
        return PageResponse.from(payments, this::toResponse);
    }

    public AdminPaymentResponse getPayment(Long paymentId) {
        return toResponse(paymentRepository.findById(paymentId)
                .orElseThrow(() -> new PaymentNotFoundException(
                        "Payment not found with id: " + paymentId)));
    }

    public AdminPaymentStatsResponse stats() {
        BigDecimal revenue = paymentRepository.sumAmountByStatus(PaymentStatus.SUCCESS);

        return new AdminPaymentStatsResponse(
                paymentRepository.count(),
                paymentRepository.countByStatus(PaymentStatus.SUCCESS),
                paymentRepository.countByStatusIn(PENDING_STATUSES),
                paymentRepository.countByStatus(PaymentStatus.FAILED),
                revenue == null ? BigDecimal.ZERO : revenue,
                false
        );
    }

    public AdminPaymentAnalyticsResponse analytics(int requestedDays) {

        int days = Math.max(1, Math.min(requestedDays, 90));
        LocalDate firstDay = LocalDate.now().minusDays(days - 1L);
        LocalDateTime since = firstDay.atStartOfDay();

        Map<LocalDate, PaymentDailyPointResponse> points = new LinkedHashMap<>();

        for (int index = 0; index < days; index++) {
            LocalDate date = firstDay.plusDays(index);
            points.put(date, new PaymentDailyPointResponse(date.toString(), 0, BigDecimal.ZERO));
        }

        for (Object[] row : paymentRepository.dailyRevenue(since, PaymentStatus.SUCCESS)) {
            LocalDate date = toLocalDate(row[0]);
            long payments = ((Number) row[1]).longValue();
            BigDecimal amount = row[2] == null
                    ? BigDecimal.ZERO
                    : new BigDecimal(row[2].toString());
            points.put(date, new PaymentDailyPointResponse(date.toString(), payments, amount));
        }

        return new AdminPaymentAnalyticsResponse(List.copyOf(points.values()));
    }

    private LocalDate toLocalDate(Object value) {
        if (value instanceof Date date) {
            return date.toLocalDate();
        }
        if (value instanceof LocalDate date) {
            return date;
        }
        if (value instanceof java.util.Date date) {
            return date.toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDate();
        }
        return LocalDate.parse(String.valueOf(value));
    }

    private AdminPaymentResponse toResponse(Payment payment) {
        return new AdminPaymentResponse(
                payment.getId(),
                payment.getOrderId(),
                payment.getUserId(),
                payment.getUserEmail(),
                payment.getAmount(),
                payment.getCurrency(),
                payment.getStatus().name(),
                payment.getRazorpayOrderId(),
                payment.getRazorpayPaymentId(),
                payment.getFailureReason(),
                payment.getCreatedAt(),
                payment.getUpdatedAt()
        );
    }
}
