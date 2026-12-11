package com.rbac.dashboard.dto;

import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.entity.UserStatus;

import java.time.Instant;

public record UserSummaryResponse(
        Integer id,
        String email,
        UserStatus status,
        RoleDto role,
        Instant createdAt,
        Instant updatedAt
) {
    public static UserSummaryResponse from(User user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getEmail(),
                user.getStatus(),
                RoleDto.from(user.getRole()),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
