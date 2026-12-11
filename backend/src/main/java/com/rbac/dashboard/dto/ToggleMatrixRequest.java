package com.rbac.dashboard.dto;

import jakarta.validation.constraints.NotNull;

public record ToggleMatrixRequest(
        @NotNull(message = "roleId is required.")
        Integer roleId,

        @NotNull(message = "permissionId is required.")
        Integer permissionId
) {
}
