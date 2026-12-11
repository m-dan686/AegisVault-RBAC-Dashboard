package com.rbac.dashboard.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rbac.dashboard.entity.AccessLog;
import com.rbac.dashboard.repository.AccessLogRepository;
import com.rbac.dashboard.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

/**
 * Captures 403 Forbidden permission denials, persists an immutable AccessLog entry (FR-09),
 * and returns a structured JSON payload naming the missing permission (NFR-05).
 */
@Component
public class AccessDeniedAuditHandler implements AccessDeniedHandler {

    private static final String FALLBACK_PERMISSION = "UNKNOWN_PERMISSION";
    private static final int MAX_IP_LENGTH = 45;
    private static final int MAX_ENDPOINT_LENGTH = 255;

    private final AccessLogRepository accessLogRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public AccessDeniedAuditHandler(
            AccessLogRepository accessLogRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper
    ) {
        this.accessLogRepository = accessLogRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException
    ) throws IOException {
        Object attr = request.getAttribute(CustomPermissionEvaluator.REQUIRED_PERMISSION_ATTR);
        String requiredPermission = attr != null ? attr.toString() : FALLBACK_PERMISSION;

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AuthenticatedUserPrincipal principal) {
            AccessLog log = new AccessLog();
            log.setUser(userRepository.getReferenceById(principal.id()));
            log.setRoleName(principal.roleName());
            log.setAttemptedAction(requiredPermission);
            log.setEndpoint(buildEndpoint(request));
            log.setIpAddress(extractClientIp(request));
            accessLogRepository.save(log);
        }

        String message = FALLBACK_PERMISSION.equals(requiredPermission)
                ? "Access Denied: You do not have permission to perform this action."
                : "Access Denied: Requires " + requiredPermission + " permission";

        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), Map.of(
                "error", "Access Denied",
                "requiredPermission", requiredPermission,
                "message", message
        ));
    }

    private static String buildEndpoint(HttpServletRequest request) {
        String raw = request.getMethod() + " " + request.getRequestURI();
        return raw.length() > MAX_ENDPOINT_LENGTH ? raw.substring(0, MAX_ENDPOINT_LENGTH) : raw;
    }

    private static String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        String ip = (forwarded != null && !forwarded.isBlank())
                ? forwarded.split(",")[0].trim()
                : request.getRemoteAddr();

        if (ip == null || ip.isBlank()) {
            return "unknown";
        }
        if (ip.startsWith("::ffff:")) {
            ip = ip.substring(7);
        }
        return ip.length() > MAX_IP_LENGTH ? ip.substring(0, MAX_IP_LENGTH) : ip;
    }
}
