package com.rbac.dashboard.controller;

import com.rbac.dashboard.constants.PermissionKey;
import com.rbac.dashboard.dto.SandboxActionResponse;
import com.rbac.dashboard.security.AuthenticatedUserPrincipal;
import com.rbac.dashboard.service.SandboxService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sandbox")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Sandbox", description = "Live protected actions for demonstrating real-time RBAC enforcement")
public class SandboxController {

    private final SandboxService sandboxService;

    public SandboxController(SandboxService sandboxService) {
        this.sandboxService = sandboxService;
    }

    @PostMapping("/create-record")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.RECORD_CREATE + "')")
    @Operation(summary = "Execute a mock create-record action")
    public ResponseEntity<SandboxActionResponse> createRecord(@AuthenticationPrincipal AuthenticatedUserPrincipal principal) {
        return ResponseEntity.ok(sandboxService.executeAction(
                "CREATE_RECORD",
                PermissionKey.RECORD_CREATE,
                "Record created successfully (simulated).",
                principal
        ));
    }

    @PutMapping("/update-record")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.RECORD_UPDATE + "')")
    @Operation(summary = "Execute a mock update-record action")
    public ResponseEntity<SandboxActionResponse> updateRecord(@AuthenticationPrincipal AuthenticatedUserPrincipal principal) {
        return ResponseEntity.ok(sandboxService.executeAction(
                "UPDATE_RECORD",
                PermissionKey.RECORD_UPDATE,
                "Record updated successfully (simulated).",
                principal
        ));
    }

    @DeleteMapping("/delete-record")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.RECORD_DELETE + "')")
    @Operation(summary = "Execute a mock delete-record action")
    public ResponseEntity<SandboxActionResponse> deleteRecord(@AuthenticationPrincipal AuthenticatedUserPrincipal principal) {
        return ResponseEntity.ok(sandboxService.executeAction(
                "DELETE_RECORD",
                PermissionKey.RECORD_DELETE,
                "Record deleted successfully (simulated).",
                principal
        ));
    }

    @GetMapping("/export-csv")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.DATA_EXPORT + "')")
    @Operation(summary = "Execute a mock CSV export action")
    public ResponseEntity<SandboxActionResponse> exportCsv(@AuthenticationPrincipal AuthenticatedUserPrincipal principal) {
        return ResponseEntity.ok(sandboxService.executeAction(
                "EXPORT_CSV",
                PermissionKey.DATA_EXPORT,
                "Sensitive CSV export generated successfully (simulated).",
                principal
        ));
    }

    @PostMapping("/approve-batch")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.BATCH_APPROVE + "')")
    @Operation(summary = "Execute a mock batch-approval action")
    public ResponseEntity<SandboxActionResponse> approveBatch(@AuthenticationPrincipal AuthenticatedUserPrincipal principal) {
        return ResponseEntity.ok(sandboxService.executeAction(
                "APPROVE_BATCH",
                PermissionKey.BATCH_APPROVE,
                "Financial batch approved successfully (simulated).",
                principal
        ));
    }
}
