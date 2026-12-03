package com.ecommerce.order.repository;

import com.ecommerce.order.entity.Order;
import com.ecommerce.order.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {

    @EntityGraph(attributePaths = "items")
    Optional<Order> findWithItemsById(Long id);

    @EntityGraph(attributePaths = "items")
    Page<Order> findByUserId(Long userId, Pageable pageable);

    long countByStatus(OrderStatus status);

    @Query("select sum(o.totalAmount) from Order o where o.status in :statuses")
    BigDecimal sumTotalByStatus(@Param("statuses") Collection<OrderStatus> statuses);

    @Query("""
            select function('date', o.createdAt), count(o), sum(o.totalAmount)
            from Order o
            where o.createdAt >= :since and o.status in :statuses
            group by function('date', o.createdAt)
            order by function('date', o.createdAt)
            """)
    List<Object[]> dailySales(
            @Param("since") LocalDateTime since,
            @Param("statuses") Collection<OrderStatus> statuses);

    @Query("""
            select i.productId, i.productName, sum(i.quantity), sum(i.price * i.quantity)
            from OrderItem i join i.order o
            where o.status in :statuses
            group by i.productId, i.productName
            order by sum(i.quantity) desc
            """)
    List<Object[]> bestSellingProducts(
            @Param("statuses") Collection<OrderStatus> statuses,
            Pageable pageable);
}
