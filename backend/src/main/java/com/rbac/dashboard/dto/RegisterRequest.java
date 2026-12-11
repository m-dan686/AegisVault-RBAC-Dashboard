package com.rbac.dashboard.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Strictly omits role/roleId/status to prevent privilege mass-assignment (Section 2.3, FR-01).
 */
public record RegisterRequest(
        @NotBlank(message = "Email is required.")
        @Email(message = "Provide a valid email address.")
        @Size(max = 255, message = "Email must not exceed 255 characters.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 128, message = "Password must be between 8 and 128 characters.")
        String password
) {
}
