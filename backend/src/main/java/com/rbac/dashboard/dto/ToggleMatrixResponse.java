package com.rbac.dashboard.dto;

public record ToggleMatrixResponse(
        Integer roleId,
        Integer permissionId,
        boolean granted,
        String message
) {
}
