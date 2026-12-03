package com.ecommerce.order.service;

import com.ecommerce.order.client.ProductClient;
import com.ecommerce.order.dto.AdminBestSellerResponse;
import com.ecommerce.order.dto.AdminOrderAnalyticsResponse;
import com.ecommerce.order.dto.AdminOrderResponse;
import com.ecommerce.order.dto.AdminOrderStatsResponse;
import com.ecommerce.order.dto.AdminSalesPointResponse;
import com.ecommerce.order.dto.OrderItemResponse;
import com.ecommerce.order.dto.PageResponse;
import com.ecommerce.order.entity.Order;
import com.ecommerce.order.entity.OrderItem;
import com.ecommerce.order.entity.OrderStatus;
import com.ecommerce.order.exception.OrderNotFoundException;
import com.ecommerce.order.exception.OrderStateException;
import com.ecommerce.order.outbox.OrderEventFactory;
import com.ecommerce.order.repository.OrderRepository;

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
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class AdminOrderService {

    private static final Set<OrderStatus> REVENUE_STATUSES =
            EnumSet.of(OrderStatus.CONFIRMED, OrderStatus.SHIPPED, OrderStatus.DELIVERED);

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS = Map.of(
            OrderStatus.PENDING_PAYMENT, Set.of(OrderStatus.CANCELLED),
            OrderStatus.PAYMENT_FAILED, Set.of(OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, Set.of(OrderStatus.SHIPPED),
            OrderStatus.SHIPPED, Set.of(OrderStatus.DELIVERED)
    );

    private final OrderRepository orderRepository;
    private final OrderPersistenceService persistenceService;
    private final OrderEventFactory eventFactory;
    private final ProductClient productClient;

    public AdminOrderService(
            OrderRepository orderRepository,
            OrderPersistenceService persistenceService,
            OrderEventFactory eventFactory,
            ProductClient productClient) {

        this.orderRepository = orderRepository;
        this.persistenceService = persistenceService;
        this.eventFactory = eventFactory;
        this.productClient = productClient;
    }

    public PageResponse<AdminOrderResponse> listOrders(
            String query,
            OrderStatus status,
            Long userId,
            LocalDate from,
            LocalDate to,
            Pageable pageable) {

        Specification<Order> specification = (root, criteriaQuery, builder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(query)) {
                String trimmed = query.trim();
                String pattern = "%" + trimmed.toLowerCase() + "%";
                List<Predicate> matches = new ArrayList<>();
                matches.add(builder.like(builder.lower(root.get("userEmail")), pattern));

                try {
                    matches.add(builder.equal(root.get("id"), Long.valueOf(trimmed)));
                } catch (NumberFormatException ignored) {
                    // Order IDs are numeric, but searches by customer email are also supported.
                }

                predicates.add(builder.or(matches.toArray(Predicate[]::new)));
            }

            if (status != null) {
                predicates.add(builder.equal(root.get("status"), status));
            }

            if (userId != null) {
                predicates.add(builder.equal(root.get("userId"), userId));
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

        Page<Order> orders = orderRepository.findAll(specification, pageable);
        return PageResponse.from(orders, this::toResponse);
    }

    public AdminOrderResponse getOrder(Long orderId) {
        return toResponse(findOrder(orderId));
    }

    @Transactional
    public AdminOrderResponse updateStatus(Long orderId, OrderStatus targetStatus) {

        Order order = findOrder(orderId);

        if (order.getStatus() == targetStatus) {
            return toResponse(order);
        }

        Set<OrderStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(order.getStatus(), Set.of());

        if (!allowed.contains(targetStatus)) {
            throw new OrderStateException(
                    "Order " + orderId + " cannot move from " + order.getStatus()
                            + " to " + targetStatus
            );
        }

        if (targetStatus == OrderStatus.CANCELLED
                && order.getStatus() == OrderStatus.PENDING_PAYMENT) {
            order.getItems().forEach(item ->
                    productClient.releaseStock(item.getProductId(), item.getQuantity()));
        }

        order.setStatus(targetStatus);

        if (targetStatus == OrderStatus.CANCELLED) {
            persistenceService.saveWithEvent(
                    order,
                    eventFactory.orderCancelled(order, "Cancelled by administrator")
            );
        } else {
            orderRepository.save(order);
        }

        return toResponse(order);
    }

    public AdminOrderStatsResponse stats() {
        return new AdminOrderStatsResponse(
                orderRepository.count(),
                orderRepository.countByStatus(OrderStatus.PENDING_PAYMENT),
                orderRepository.countByStatus(OrderStatus.CONFIRMED),
                orderRepository.countByStatus(OrderStatus.SHIPPED),
                orderRepository.countByStatus(OrderStatus.DELIVERED),
                orderRepository.countByStatus(OrderStatus.CANCELLED),
                orderRepository.countByStatus(OrderStatus.PAYMENT_FAILED),
                totalRevenue()
        );
    }

    public AdminOrderAnalyticsResponse analytics(int requestedDays) {

        int days = Math.max(1, Math.min(requestedDays, 90));
        LocalDate firstDay = LocalDate.now().minusDays(days - 1L);
        LocalDateTime since = firstDay.atStartOfDay();

        Map<LocalDate, AdminSalesPointResponse> points = new LinkedHashMap<>();

        for (int index = 0; index < days; index++) {
            LocalDate date = firstDay.plusDays(index);
            points.put(date, new AdminSalesPointResponse(date.toString(), 0, BigDecimal.ZERO));
        }

        for (Object[] row : orderRepository.dailySales(since, REVENUE_STATUSES)) {
            LocalDate date = toLocalDate(row[0]);
            long orders = ((Number) row[1]).longValue();
            BigDecimal revenue = toMoney(row[2]);
            points.put(date, new AdminSalesPointResponse(date.toString(), orders, revenue));
        }

        List<AdminBestSellerResponse> bestSelling = orderRepository
                .bestSellingProducts(REVENUE_STATUSES, Pageable.ofSize(5))
                .stream()
                .map(row -> new AdminBestSellerResponse(
                        ((Number) row[0]).longValue(),
                        String.valueOf(row[1]),
                        ((Number) row[2]).longValue(),
                        toMoney(row[3])
                ))
                .toList();

        return new AdminOrderAnalyticsResponse(List.copyOf(points.values()), bestSelling);
    }

    private Order findOrder(Long orderId) {
        return orderRepository.findWithItemsById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(
                        "Order not found with id: " + orderId));
    }

    private BigDecimal totalRevenue() {
        BigDecimal revenue = orderRepository.sumTotalByStatus(REVENUE_STATUSES);
        return revenue == null ? BigDecimal.ZERO : revenue;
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

    private BigDecimal toMoney(Object value) {
        return value == null ? BigDecimal.ZERO : new BigDecimal(value.toString());
    }

    private AdminOrderResponse toResponse(Order order) {
        return new AdminOrderResponse(
                order.getId(),
                order.getUserId(),
                order.getUserEmail(),
                order.getTotalAmount(),
                order.getStatus().name(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                order.getItems().stream().map(this::mapItem).toList()
        );
    }

    private OrderItemResponse mapItem(OrderItem item) {
        BigDecimal subtotal = item.getPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity()));

        return new OrderItemResponse(
                item.getProductId(),
                item.getProductName(),
                item.getPrice(),
                item.getQuantity(),
                subtotal
        );
    }
}
