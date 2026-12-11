package com.rbac.dashboard.dto;

import com.rbac.dashboard.entity.AccessLog;

import java.time.Instant;

public record AccessLogResponse(
        Long id,
        Integer userId,
        String userEmail,
        String roleName,
        String attemptedAction,
        String endpoint,
        String ipAddress,
        Instant createdAt
) {
    public static AccessLogResponse from(AccessLog log) {
        Integer uid = log.getUser() != null ? log.getUser().getId() : null;
        String email = log.getUser() != null ? log.getUser().getEmail() : null;
        return new AccessLogResponse(
                log.getId(),
                uid,
                email,
                log.getRoleName(),
                log.getAttemptedAction(),
                log.getEndpoint(),
                log.getIpAddress(),
                log.getCreatedAt()
        );
    }
}
