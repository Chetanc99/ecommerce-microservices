package com.ecommerce.server.repository;

import com.ecommerce.server.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDateTime;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    Optional<User> findByEmail(String email);

    long countByRole(String role);

    long countByRoleAndCreatedAtGreaterThanEqual(String role, LocalDateTime createdAt);
}
