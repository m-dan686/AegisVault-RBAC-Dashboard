package com.rbac.dashboard.dto;

import com.rbac.dashboard.entity.UserStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateUserStatusRequest(
        @NotNull(message = "status is required.")
        UserStatus status
) {
}
