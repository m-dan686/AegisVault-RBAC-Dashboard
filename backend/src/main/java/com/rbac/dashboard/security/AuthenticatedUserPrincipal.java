package com.rbac.dashboard.security;

import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.entity.UserStatus;

/**
 * Authenticated user snapshot loaded live from MySQL on each request.
 */
public record AuthenticatedUserPrincipal(
        Integer id,
        String email,
        Integer roleId,
        String roleName,
        UserStatus status
) {
    public static AuthenticatedUserPrincipal from(User user) {
        return new AuthenticatedUserPrincipal(
                user.getId(),
                user.getEmail(),
                user.getRole().getId(),
                user.getRole().getName(),
                user.getStatus()
        );
    }
}
