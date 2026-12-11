package com.rbac.dashboard.dto;

import com.rbac.dashboard.entity.Permission;

public record PermissionDto(
        Integer id,
        String permKey,
        String module,
        String description
) {
    public static PermissionDto from(Permission permission) {
        return new PermissionDto(
                permission.getId(),
                permission.getPermKey(),
                permission.getModule(),
                permission.getDescription()
        );
    }
}
