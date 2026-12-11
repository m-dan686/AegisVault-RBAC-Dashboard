package com.rbac.dashboard.dto;

import java.util.List;

public record MatrixResponse(
        List<RoleDto> roles,
        List<PermissionDto> permissions,
        List<MatrixMappingDto> mappings
) {
}
