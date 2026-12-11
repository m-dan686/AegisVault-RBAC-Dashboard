package com.rbac.dashboard.dto;

import java.time.Instant;

public record SandboxActionResponse(
        String action,
        String requiredPermission,
        String status,
        String executedBy,
        String roleName,
        String message,
        Instant timestamp
) {
}
