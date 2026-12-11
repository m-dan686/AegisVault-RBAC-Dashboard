package com.rbac.dashboard.dto;

public record AuthResponse(
        String token,
        UserProfileResponse user
) {
}
