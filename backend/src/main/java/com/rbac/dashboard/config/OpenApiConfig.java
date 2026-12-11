package com.rbac.dashboard.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * Configures SpringDoc OpenAPI (Swagger UI) with Bearer JWT authorization.
 */
@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "RBAC Dashboard API",
                version = "1.0.0",
                description = "Role-Based Access Control (RBAC) Dashboard REST API with real-time permission enforcement and immutable access-denied audit logging."
        )
)
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT"
)
public class OpenApiConfig {
}
