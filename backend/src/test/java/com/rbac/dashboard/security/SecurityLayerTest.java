package com.rbac.dashboard.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rbac.dashboard.constants.PermissionKey;
import com.rbac.dashboard.entity.AccessLog;
import com.rbac.dashboard.entity.Role;
import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.entity.UserStatus;
import com.rbac.dashboard.repository.AccessLogRepository;
import com.rbac.dashboard.repository.UserRepository;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.Collections;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SecurityLayerTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @AfterEach
    void cleanup() {
        SecurityContextHolder.clearContext();
        RequestContextHolder.resetRequestAttributes();
    }

    @Test
    void jwtServiceGeneratesAndParsesUserAndRoleClaims() {
        JwtService jwtService = new JwtService("test-secret-key-with-at-least-32-characters", 3_600_000L);
        Role role = new Role();
        role.setId(4);
        role.setName("Editor");

        User user = new User();
        user.setId(42);
        user.setEmail("editor@rbac.local");
        user.setRole(role);

        String token = jwtService.generateToken(user);
        JwtService.JwtClaims claims = jwtService.parseAndValidate(token);

        assertThat(claims.userId()).isEqualTo(42);
        assertThat(claims.roleId()).isEqualTo(4);
        assertThat(claims.email()).isEqualTo("editor@rbac.local");
    }

    @Test
    void permissionEvaluatorSetsRequestAttributeOnDenial() {
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.existsPermissionForUser(7L, PermissionKey.RECORD_DELETE)).thenReturn(false);

        CustomPermissionEvaluator evaluator = new CustomPermissionEvaluator(userRepository);
        MockHttpServletRequest request = new MockHttpServletRequest();
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

        AuthenticatedUserPrincipal principal = new AuthenticatedUserPrincipal(
                7, "viewer@rbac.local", 5, "Viewer", UserStatus.ACTIVE
        );
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(principal, null, Collections.emptyList());

        boolean allowed = evaluator.hasPermission(auth, null, PermissionKey.RECORD_DELETE);

        assertThat(allowed).isFalse();
        assertThat(request.getAttribute(CustomPermissionEvaluator.REQUIRED_PERMISSION_ATTR))
                .isEqualTo(PermissionKey.RECORD_DELETE);
    }

    @Test
    void accessDeniedHandlerPersistsImmutableLogWithNormalizedIp() throws Exception {
        AccessLogRepository logRepository = mock(AccessLogRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        User userRef = new User();
        userRef.setId(9);
        when(userRepository.getReferenceById(9)).thenReturn(userRef);

        AccessDeniedAuditHandler handler = new AccessDeniedAuditHandler(logRepository, userRepository, objectMapper);

        AuthenticatedUserPrincipal principal = new AuthenticatedUserPrincipal(
                9, "viewer@rbac.local", 5, "Viewer", UserStatus.ACTIVE
        );
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, Collections.emptyList())
        );

        MockHttpServletRequest request = new MockHttpServletRequest("DELETE", "/api/sandbox/delete-record");
        request.addHeader("X-Forwarded-For", "::ffff:203.0.113.19, 10.0.0.2");
        request.setAttribute(CustomPermissionEvaluator.REQUIRED_PERMISSION_ATTR, PermissionKey.RECORD_DELETE);
        MockHttpServletResponse response = new MockHttpServletResponse();

        handler.handle(request, response, new AccessDeniedException("Denied"));

        assertThat(response.getStatus()).isEqualTo(403);
        assertThat(response.getContentAsString()).contains("RECORD_DELETE");

        ArgumentCaptor<AccessLog> captor = ArgumentCaptor.forClass(AccessLog.class);
        verify(logRepository).save(captor.capture());
        AccessLog saved = captor.getValue();
        assertThat(saved.getRoleName()).isEqualTo("Viewer");
        assertThat(saved.getAttemptedAction()).isEqualTo(PermissionKey.RECORD_DELETE);
        assertThat(saved.getEndpoint()).isEqualTo("DELETE /api/sandbox/delete-record");
        assertThat(saved.getIpAddress()).isEqualTo("203.0.113.19");
    }

    @Test
    void jwtFilterShortCircuitsSuspendedAccountBeforeAuthorization() throws Exception {
        JwtService jwtService = new JwtService("test-secret-key-with-at-least-32-characters", 3_600_000L);
        UserRepository userRepository = mock(UserRepository.class);
        FilterChain filterChain = mock(FilterChain.class);

        Role role = new Role();
        role.setId(4);
        role.setName("Editor");

        User suspendedUser = new User();
        suspendedUser.setId(15);
        suspendedUser.setEmail("suspended@rbac.local");
        suspendedUser.setRole(role);
        suspendedUser.setStatus(UserStatus.SUSPENDED);

        String token = jwtService.generateToken(suspendedUser);
        when(userRepository.findWithRoleById(15)).thenReturn(Optional.of(suspendedUser));

        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(jwtService, userRepository, objectMapper);
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/users");
        request.addHeader("Authorization", "Bearer " + token);
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request, response, filterChain);

        assertThat(response.getStatus()).isEqualTo(403);
        assertThat(response.getContentAsString()).contains("ACCOUNT_SUSPENDED");
        verify(filterChain, never()).doFilter(any(), any());
    }
}
