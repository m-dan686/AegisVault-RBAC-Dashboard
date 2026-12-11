package com.rbac.dashboard.dto;

public record DeleteRoleResponse(
        Integer deletedRoleId,
        int reassignedUsersCount,
        String message
) {
}
