package com.rbac.dashboard.dto;

import jakarta.validation.constraints.NotNull;

public record UpdateUserRoleRequest(
        @NotNull(message = "roleId is required.")
        Integer roleId
) {
}
