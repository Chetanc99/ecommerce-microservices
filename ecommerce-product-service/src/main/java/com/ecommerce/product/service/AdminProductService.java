package com.ecommerce.product.service;

import com.ecommerce.product.dto.AdminProductStatsResponse;
import com.ecommerce.product.dto.PageResponse;
import com.ecommerce.product.dto.ProductFacetCountResponse;
import com.ecommerce.product.dto.ProductResponse;
import com.ecommerce.product.entity.Product;
import com.ecommerce.product.repository.ProductRepository;

import jakarta.persistence.criteria.Predicate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdminProductService {

    private static final int LOW_STOCK_THRESHOLD = 5;

    private final ProductRepository productRepository;

    public AdminProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public PageResponse<ProductResponse> listProducts(
            String query,
            String category,
            String brand,
            Boolean lowStock,
            Boolean outOfStock,
            Pageable pageable) {

        Specification<Product> specification = (root, criteriaQuery, builder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(query)) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("name")), pattern),
                        builder.like(builder.lower(root.get("brand")), pattern)
                ));
            }

            if (StringUtils.hasText(category)) {
                predicates.add(builder.equal(
                        builder.lower(root.get("category")),
                        category.trim().toLowerCase()
                ));
            }

            if (StringUtils.hasText(brand)) {
                predicates.add(builder.equal(
                        builder.lower(root.get("brand")),
                        brand.trim().toLowerCase()
                ));
            }

            if (Boolean.TRUE.equals(lowStock)) {
                predicates.add(builder.greaterThan(root.get("quantity"), 0));
                predicates.add(builder.lessThanOrEqualTo(root.get("quantity"), LOW_STOCK_THRESHOLD));
            }

            if (Boolean.TRUE.equals(outOfStock)) {
                predicates.add(builder.equal(root.get("quantity"), 0));
            }

            return builder.and(predicates.toArray(Predicate[]::new));
        };

        Page<Product> products = productRepository.findAll(specification, pageable);
        return PageResponse.from(products, this::toResponse);
    }

    public AdminProductStatsResponse stats() {
        List<ProductFacetCountResponse> categories = toFacets(productRepository.countByCategory());
        List<ProductFacetCountResponse> brands = toFacets(productRepository.countByBrand());

        return new AdminProductStatsResponse(
                productRepository.count(),
                productRepository.countLowStock(LOW_STOCK_THRESHOLD),
                productRepository.countByQuantity(0),
                categories.size(),
                categories,
                brands
        );
    }

    private List<ProductFacetCountResponse> toFacets(List<Object[]> rows) {
        return rows.stream()
                .map(row -> new ProductFacetCountResponse(
                        row[0] == null ? "Unbranded" : row[0].toString(),
                        ((Number) row[1]).longValue()
                ))
                .toList();
    }

    private ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getQuantity(),
                product.getCategory(),
                product.getBrand(),
                product.getImageUrl(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
