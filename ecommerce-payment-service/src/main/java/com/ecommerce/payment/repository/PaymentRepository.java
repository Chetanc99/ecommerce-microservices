package com.ecommerce.payment.repository;

import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long>, JpaSpecificationExecutor<Payment> {

    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);

    Optional<Payment> findFirstByOrderIdAndStatusInOrderByCreatedAtDesc(
            Long orderId, Collection<PaymentStatus> statuses);

    Optional<Payment> findFirstByOrderIdOrderByCreatedAtDesc(Long orderId);

    boolean existsByRazorpayPaymentIdAndIdNot(String razorpayPaymentId, Long id);

    List<Payment> findByOrderIdOrderByCreatedAtDesc(Long orderId);

    long countByStatus(PaymentStatus status);

    long countByStatusIn(Collection<PaymentStatus> statuses);

    @Query("select sum(p.amount) from Payment p where p.status = :status")
    BigDecimal sumAmountByStatus(@Param("status") PaymentStatus status);

    @Query("""
            select function('date', p.createdAt), count(p), sum(p.amount)
            from Payment p
            where p.createdAt >= :since and p.status = :status
            group by function('date', p.createdAt)
            order by function('date', p.createdAt)
            """)
    List<Object[]> dailyRevenue(
            @Param("since") LocalDateTime since,
            @Param("status") PaymentStatus status);
}
