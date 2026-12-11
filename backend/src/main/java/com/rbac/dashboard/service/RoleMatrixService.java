package com.rbac.dashboard.service;

import com.rbac.dashboard.constants.PermissionKey;
import com.rbac.dashboard.dto.CreateRoleRequest;
import com.rbac.dashboard.dto.DeleteRoleResponse;
import com.rbac.dashboard.dto.MatrixMappingDto;
import com.rbac.dashboard.dto.MatrixResponse;
import com.rbac.dashboard.dto.PermissionDto;
import com.rbac.dashboard.dto.RoleDto;
import com.rbac.dashboard.dto.ToggleMatrixResponse;
import com.rbac.dashboard.entity.Permission;
import com.rbac.dashboard.entity.Role;
import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.exception.ApiException;
import com.rbac.dashboard.repository.PermissionRepository;
import com.rbac.dashboard.repository.RoleRepository;
import com.rbac.dashboard.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class RoleMatrixService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRepository userRepository;

    public RoleMatrixService(
            RoleRepository roleRepository,
            PermissionRepository permissionRepository,
            UserRepository userRepository
    ) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public MatrixResponse getMatrix() {
        List<Role> roles = roleRepository.findAllWithPermissionsByOrderByIdAsc();
        List<Permission> permissions = permissionRepository.findAllByOrderByModuleAscIdAsc();

        List<RoleDto> roleDtos = roles.stream().map(RoleDto::from).toList();
        List<PermissionDto> permissionDtos = permissions.stream().map(PermissionDto::from).toList();

        List<MatrixMappingDto> mappings = new ArrayList<>();
        for (Role role : roles) {
            for (Permission perm : role.getPermissions()) {
                mappings.add(new MatrixMappingDto(role.getId(), perm.getId()));
            }
        }

        return new MatrixResponse(roleDtos, permissionDtos, mappings);
    }

    @Transactional
    public RoleDto createCustomRole(CreateRoleRequest request) {
        String name = request.name().trim();
        if (roleRepository.existsByNameIgnoreCase(name)) {
            throw ApiException.conflict("A role named '" + name + "' already exists.");
        }

        Role role = new Role();
        role.setName(name);
        role.setDescription(request.description() != null ? request.description().trim() : "");
        role.setSystem(false);

        Role saved = roleRepository.save(role);
        return RoleDto.from(saved);
    }

    @Transactional
    public DeleteRoleResponse deleteCustomRole(Integer roleId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> ApiException.notFound("Role not found."));

        if (role.isSystem()) {
            throw ApiException.conflict("System roles cannot be deleted.");
        }

        // Reassign affected users to Viewer (id = 5) before deleting role (ON DELETE RESTRICT safe).
        int reassignedCount = userRepository.reassignRoleBulk(roleId, Role.VIEWER_ID);
        roleRepository.delete(role);

        return new DeleteRoleResponse(
                roleId,
                reassignedCount,
                "Deleted role '" + role.getName() + "' and reassigned " + reassignedCount + " user(s) to Viewer."
        );
    }

    @Transactional
    public ToggleMatrixResponse togglePermission(Integer roleId, Integer permissionId, Integer callerUserId) {
        if (Role.SUPER_ADMIN_ID == roleId) {
            throw ApiException.conflict(
                    "Super Admin permissions are immutable and cannot be modified in the matrix."
            );
        }

        Role role = roleRepository.findWithPermissionsById(roleId)
                .orElseThrow(() -> ApiException.notFound("Role not found."));
        Permission permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> ApiException.notFound("Permission not found."));
        User caller = userRepository.findWithRoleById(callerUserId)
                .orElseThrow(() -> ApiException.unauthorized("Caller account not found."));

        Permission existingMatch = role.getPermissions().stream()
                .filter(p -> p.getId().equals(permissionId))
                .findFirst()
                .orElse(null);

        boolean granted;
        if (existingMatch != null) {
            // Self-lockout guard: prevent caller from stripping ROLE_MANAGE from their own role.
            if (caller.getRole().getId().equals(roleId)
                    && PermissionKey.ROLE_MANAGE.equals(permission.getPermKey())) {
                throw ApiException.conflict(
                        "Cannot revoke ROLE_MANAGE from your own assigned role."
                );
            }
            role.getPermissions().remove(existingMatch);
            granted = false;
        } else {
            role.getPermissions().add(permission);
            granted = true;
        }

        roleRepository.save(role);

        String actionWord = granted ? "Granted" : "Revoked";
        return new ToggleMatrixResponse(
                roleId,
                permissionId,
                granted,
                actionWord + " " + permission.getPermKey() + " for role " + role.getName() + "."
        );
    }
}
