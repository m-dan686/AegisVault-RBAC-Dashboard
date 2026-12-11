package com.rbac.dashboard.repository;

import com.rbac.dashboard.entity.AccessLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;

public interface AccessLogRepository extends JpaRepository<AccessLog, Long>, JpaSpecificationExecutor<AccessLog> {

    @Override
    @EntityGraph(attributePaths = "user")
    @NonNull
    Page<AccessLog> findAll(@Nullable Specification<AccessLog> spec, @NonNull Pageable pageable);
}
