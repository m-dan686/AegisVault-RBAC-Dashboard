package com.rbac.dashboard.security;

import com.rbac.dashboard.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.access.PermissionEvaluator;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.io.Serializable;

/**
 * Real-time Policy Decision Point (PDP) that checks role_permissions in MySQL
 * on every protected method invocation (FR-08, NFR-04).
 */
@Component
public class CustomPermissionEvaluator implements PermissionEvaluator {

    public static final String REQUIRED_PERMISSION_ATTR = "REQUIRED_PERMISSION";

    private final UserRepository userRepository;

    public CustomPermissionEvaluator(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public boolean hasPermission(Authentication authentication, Object targetDomainObject, Object permission) {
        if (authentication == null || !authentication.isAuthenticated() || permission == null) {
            return false;
        }
        if (!(authentication.getPrincipal() instanceof AuthenticatedUserPrincipal principal)) {
            return false;
        }

        String permKey = permission.toString();
        boolean allowed = userRepository.existsPermissionForUser(principal.id().longValue(), permKey);
        if (!allowed) {
            recordRequiredPermission(permKey);
        }
        return allowed;
    }

    @Override
    public boolean hasPermission(
            Authentication authentication,
            Serializable targetId,
            String targetType,
            Object permission
    ) {
        return hasPermission(authentication, null, permission);
    }

    private static void recordRequiredPermission(String permKey) {
        RequestAttributes attrs = RequestContextHolder.getRequestAttributes();
        if (attrs instanceof ServletRequestAttributes servletAttrs) {
            HttpServletRequest request = servletAttrs.getRequest();
            request.setAttribute(REQUIRED_PERMISSION_ATTR, permKey);
        }
    }
}
