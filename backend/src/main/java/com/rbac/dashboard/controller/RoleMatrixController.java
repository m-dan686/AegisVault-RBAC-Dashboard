package com.rbac.dashboard.controller;

import com.rbac.dashboard.constants.PermissionKey;
import com.rbac.dashboard.dto.CreateRoleRequest;
import com.rbac.dashboard.dto.DeleteRoleResponse;
import com.rbac.dashboard.dto.MatrixResponse;
import com.rbac.dashboard.dto.RoleDto;
import com.rbac.dashboard.dto.ToggleMatrixRequest;
import com.rbac.dashboard.dto.ToggleMatrixResponse;
import com.rbac.dashboard.security.AuthenticatedUserPrincipal;
import com.rbac.dashboard.service.RoleMatrixService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Roles & Matrix", description = "Role management and real-time permissions matrix")
public class RoleMatrixController {

    private final RoleMatrixService roleMatrixService;

    public RoleMatrixController(RoleMatrixService roleMatrixService) {
        this.roleMatrixService = roleMatrixService;
    }

    @GetMapping("/matrix")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.ROLE_VIEW + "')")
    @Operation(summary = "Fetch roles, permissions, and active matrix mappings")
    public ResponseEntity<MatrixResponse> getMatrix() {
        return ResponseEntity.ok(roleMatrixService.getMatrix());
    }

    @PutMapping("/matrix/toggle")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.ROLE_MANAGE + "')")
    @Operation(summary = "Toggle a permission for a role with immediate effect")
    public ResponseEntity<ToggleMatrixResponse> togglePermission(
            @Valid @RequestBody ToggleMatrixRequest request,
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(roleMatrixService.togglePermission(
                request.roleId(),
                request.permissionId(),
                principal.id()
        ));
    }

    @PostMapping("/roles")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.ROLE_MANAGE + "')")
    @Operation(summary = "Create a custom non-system role")
    public ResponseEntity<RoleDto> createRole(@Valid @RequestBody CreateRoleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roleMatrixService.createCustomRole(request));
    }

    @DeleteMapping("/roles/{id}")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.ROLE_MANAGE + "')")
    @Operation(summary = "Delete a custom role and reassign its users to Viewer")
    public ResponseEntity<DeleteRoleResponse> deleteRole(@PathVariable Integer id) {
        return ResponseEntity.ok(roleMatrixService.deleteCustomRole(id));
    }
}
