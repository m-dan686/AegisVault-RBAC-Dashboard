package com.rbac.dashboard.service;

import com.rbac.dashboard.dto.SandboxActionResponse;
import com.rbac.dashboard.security.AuthenticatedUserPrincipal;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class SandboxService {

    public SandboxActionResponse executeAction(
            String actionName,
            String requiredPermission,
            String summaryMessage,
            AuthenticatedUserPrincipal principal
    ) {
        return new SandboxActionResponse(
                actionName,
                requiredPermission,
                "EXECUTED",
                principal.email(),
                principal.roleName(),
                summaryMessage,
                Instant.now()
        );
    }
}
