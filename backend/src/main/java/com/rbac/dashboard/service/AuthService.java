package com.rbac.dashboard.service;

import com.rbac.dashboard.dto.AuthResponse;
import com.rbac.dashboard.dto.LoginRequest;
import com.rbac.dashboard.dto.RegisterRequest;
import com.rbac.dashboard.dto.UserProfileResponse;
import com.rbac.dashboard.entity.Role;
import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.entity.UserStatus;
import com.rbac.dashboard.exception.ApiException;
import com.rbac.dashboard.repository.PermissionRepository;
import com.rbac.dashboard.repository.RoleRepository;
import com.rbac.dashboard.repository.UserRepository;
import com.rbac.dashboard.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PermissionRepository permissionRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw ApiException.conflict("An account with this email already exists.");
        }

        // Enforce Principle of Least Privilege: always assign Viewer (role_id = 5) on signup.
        Role viewerRole = roleRepository.findById(Role.VIEWER_ID)
                .orElseThrow(() -> ApiException.notFound("Default Viewer role (ID 5) is missing from database."));

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(viewerRole);
        user.setStatus(UserStatus.ACTIVE);

        User saved = userRepository.save(user);
        List<String> permissions = permissionRepository.findPermKeysByRoleId(viewerRole.getId());
        String token = jwtService.generateToken(saved);

        return new AuthResponse(token, UserProfileResponse.from(saved, permissions));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw ApiException.forbidden(
                    "ACCOUNT_SUSPENDED",
                    "Your account has been suspended. Contact an administrator."
            );
        }

        List<String> permissions = permissionRepository.findPermKeysByRoleId(user.getRole().getId());
        String token = jwtService.generateToken(user);

        return new AuthResponse(token, UserProfileResponse.from(user, permissions));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile(Integer userId) {
        User user = userRepository.findWithRoleById(userId)
                .orElseThrow(() -> ApiException.notFound("Authenticated user was not found."));
        List<String> permissions = permissionRepository.findPermKeysByRoleId(user.getRole().getId());
        return UserProfileResponse.from(user, permissions);
    }
}
