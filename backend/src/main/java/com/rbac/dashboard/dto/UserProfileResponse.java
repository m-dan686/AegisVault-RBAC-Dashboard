package com.rbac.dashboard.dto;

import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.entity.UserStatus;

import java.time.Instant;
import java.util.List;

public record UserProfileResponse(
        Integer id,
        String email,
        UserStatus status,
        RoleDto role,
        List<String> permissions,
        Instant createdAt
) {
    public static UserProfileResponse from(User user, List<String> permissions) {
        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getStatus(),
                RoleDto.from(user.getRole()),
                permissions,
                user.getCreatedAt()
        );
    }
}
