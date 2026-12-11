package com.rbac.dashboard.controller;

import com.rbac.dashboard.constants.PermissionKey;
import com.rbac.dashboard.dto.AccessLogResponse;
import com.rbac.dashboard.dto.PagedResponse;
import com.rbac.dashboard.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/logs")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Audit Logs", description = "Read-only access-denied security audit log")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @GetMapping("/denied")
    @PreAuthorize("hasPermission(null, '" + PermissionKey.LOG_VIEW + "')")
    @Operation(summary = "List access-denied audit logs with filtering and pagination")
    public ResponseEntity<PagedResponse<AccessLogResponse>> getDeniedLogs(
            @RequestParam(required = false) String user,
            @RequestParam(required = false) String roleName,
            @RequestParam(required = false) String attemptedAction,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        int clampedSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(Math.max(page, 0), clampedSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(auditLogService.getDeniedLogs(user, roleName, attemptedAction, from, to, pageable));
    }
}
