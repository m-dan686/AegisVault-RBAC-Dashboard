package com.rbac.dashboard.controller;

import com.rbac.dashboard.constants.PermissionKey;
import com.rbac.dashboard.dto.PagedResponse;
import com.rbac.dashboard.dto.UpdateUserRoleRequest;
import com.rbac.dashboard.dto.UpdateUserStatusRequest;
import com.rbac.dashboard.dto.UserSummaryResponse;
import com.rbac.dashboard.entity.UserStatus;
import com.rbac.dashboard.security.AuthenticatedUserPrincipal;
import com.rbac.dashboard.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Users", description = "User directory, role assignment, and status management")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasPermission(null, '" + PermissionKey.USER_VIEW + "')")
    @Operation(summary = "List registered users with pagination and filtering")
    public ResponseEntity<PagedResponse<UserSummaryResponse>> listUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer roleId,
            @RequestParam(required = false) UserStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        int clampedSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(Math.max(page, 0), clampedSize, Sort.by(Sort.Direction.ASC, "id"));
        return ResponseEntity.ok(userService.listUsers(search, roleId, status, pageable));
    }

    @PatchMapping("/{id}/role")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.USER_MANAGE + "')")
    @Operation(summary = "Reassign a user's role with immediate enforcement")
    public ResponseEntity<UserSummaryResponse> updateUserRole(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateUserRoleRequest request,
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(userService.updateUserRole(id, request.roleId(), principal.id()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.USER_MANAGE + "')")
    @Operation(summary = "Activate or suspend a user account")
    public ResponseEntity<UserSummaryResponse> updateUserStatus(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(userService.updateUserStatus(id, request.status(), principal.id()));
    }
}
