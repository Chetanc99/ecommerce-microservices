package com.ecommerce.product.repository;

import com.ecommerce.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Page<Product> findByCategoryIgnoreCase(String category, Pageable pageable);

    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);

    @Query("select count(p) from Product p where p.quantity > 0 and p.quantity <= :threshold")
    long countLowStock(@Param("threshold") int threshold);

    long countByQuantity(Integer quantity);

    @Query("select p.category, count(p) from Product p group by p.category order by p.category")
    List<Object[]> countByCategory();

    @Query("select p.brand, count(p) from Product p where p.brand is not null group by p.brand order by p.brand")
    List<Object[]> countByBrand();
}
