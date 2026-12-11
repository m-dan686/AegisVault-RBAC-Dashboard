package com.rbac.dashboard.dto;

import com.rbac.dashboard.entity.Role;

public record RoleDto(
        Integer id,
        String name,
        String description,
        boolean isSystem
) {
    public static RoleDto from(Role role) {
        return new RoleDto(
                role.getId(),
                role.getName(),
                role.getDescription(),
                role.isSystem()
        );
    }
}
