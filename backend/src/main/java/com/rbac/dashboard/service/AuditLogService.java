package com.rbac.dashboard.service;

import com.rbac.dashboard.dto.AccessLogResponse;
import com.rbac.dashboard.dto.PagedResponse;
import com.rbac.dashboard.entity.AccessLog;
import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.repository.AccessLogRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class AuditLogService {

    private final AccessLogRepository accessLogRepository;

    public AuditLogService(AccessLogRepository accessLogRepository) {
        this.accessLogRepository = accessLogRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<AccessLogResponse> getDeniedLogs(
            String userSearch,
            String roleName,
            String attemptedAction,
            Instant from,
            Instant to,
            Pageable pageable
    ) {
        Specification<AccessLog> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (userSearch != null && !userSearch.isBlank()) {
                Join<AccessLog, User> userJoin = root.join("user", JoinType.LEFT);
                predicates.add(cb.like(
                        cb.lower(userJoin.get("email")),
                        "%" + userSearch.trim().toLowerCase() + "%"
                ));
            }
            if (roleName != null && !roleName.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("roleName")), roleName.trim().toLowerCase()));
            }
            if (attemptedAction != null && !attemptedAction.isBlank()) {
                predicates.add(cb.equal(root.get("attemptedAction"), attemptedAction.trim()));
            }
            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from));
            }
            if (to != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), to));
            }

            return cb.and(predicates.toArray(Predicate[]::new));
        };

        Page<AccessLogResponse> page = accessLogRepository.findAll(spec, pageable).map(AccessLogResponse::from);
        return PagedResponse.from(page);
    }
}
