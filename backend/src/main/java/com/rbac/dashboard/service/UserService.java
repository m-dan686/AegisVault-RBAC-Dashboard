package com.rbac.dashboard.service;

import com.rbac.dashboard.dto.PagedResponse;
import com.rbac.dashboard.dto.UserSummaryResponse;
import com.rbac.dashboard.entity.Role;
import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.entity.UserStatus;
import com.rbac.dashboard.exception.ApiException;
import com.rbac.dashboard.repository.RoleRepository;
import com.rbac.dashboard.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public UserService(UserRepository userRepository, RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserSummaryResponse> listUsers(
            String search,
            Integer roleId,
            UserStatus status,
            Pageable pageable
    ) {
        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (search != null && !search.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("email")), "%" + search.trim().toLowerCase() + "%"));
            }
            if (roleId != null) {
                predicates.add(cb.equal(root.get("role").get("id"), roleId));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };

        Page<UserSummaryResponse> page = userRepository.findAll(spec, pageable).map(UserSummaryResponse::from);
        return PagedResponse.from(page);
    }

    @Transactional
    public UserSummaryResponse updateUserRole(Integer targetUserId, Integer newRoleId, Integer callerUserId) {
        User caller = userRepository.findWithRoleById(callerUserId)
                .orElseThrow(() -> ApiException.unauthorized("Caller account not found."));
        User target = userRepository.findWithRoleById(targetUserId)
                .orElseThrow(() -> ApiException.notFound("Target user not found."));
        Role newRole = roleRepository.findById(newRoleId)
                .orElseThrow(() -> ApiException.notFound("Target role not found."));

        boolean callerIsSuperAdmin = caller.getRole().getId().equals(Role.SUPER_ADMIN_ID);
        boolean targetIsSuperAdmin = target.getRole().getId().equals(Role.SUPER_ADMIN_ID);
        boolean assigningSuperAdmin = newRole.getId().equals(Role.SUPER_ADMIN_ID);

        if (!callerIsSuperAdmin && (assigningSuperAdmin || targetIsSuperAdmin)) {
            throw ApiException.forbidden(
                    "SUPER_ADMIN_PROTECTED",
                    "Only a Super Admin can assign or modify the Super Admin role."
            );
        }

        // NFR-03: Prevent demoting the sole remaining active Super Admin account.
        if (targetIsSuperAdmin && target.getStatus() == UserStatus.ACTIVE && !assigningSuperAdmin) {
            List<User> activeSuperAdmins = userRepository.findByRoleIdAndStatusForUpdate(
                    Role.SUPER_ADMIN_ID, UserStatus.ACTIVE
            );
            if (activeSuperAdmins.size() <= 1) {
                throw ApiException.conflict(
                        "Cannot demote the sole remaining active Super Admin account (NFR-03)."
                );
            }
        }

        target.setRole(newRole);
        User saved = userRepository.save(target);
        return UserSummaryResponse.from(saved);
    }

    @Transactional
    public UserSummaryResponse updateUserStatus(Integer targetUserId, UserStatus newStatus, Integer callerUserId) {
        if (targetUserId.equals(callerUserId) && newStatus == UserStatus.SUSPENDED) {
            throw ApiException.conflict("You cannot suspend your own account.");
        }

        User caller = userRepository.findWithRoleById(callerUserId)
                .orElseThrow(() -> ApiException.unauthorized("Caller account not found."));
        User target = userRepository.findWithRoleById(targetUserId)
                .orElseThrow(() -> ApiException.notFound("Target user not found."));

        boolean callerIsSuperAdmin = caller.getRole().getId().equals(Role.SUPER_ADMIN_ID);
        boolean targetIsSuperAdmin = target.getRole().getId().equals(Role.SUPER_ADMIN_ID);

        if (!callerIsSuperAdmin && targetIsSuperAdmin) {
            throw ApiException.forbidden(
                    "SUPER_ADMIN_PROTECTED",
                    "Only a Super Admin can change a Super Admin account status."
            );
        }

        if (targetIsSuperAdmin && target.getStatus() == UserStatus.ACTIVE && newStatus == UserStatus.SUSPENDED) {
            List<User> activeSuperAdmins = userRepository.findByRoleIdAndStatusForUpdate(
                    Role.SUPER_ADMIN_ID, UserStatus.ACTIVE
            );
            if (activeSuperAdmins.size() <= 1) {
                throw ApiException.conflict(
                        "Cannot suspend the sole remaining active Super Admin account (NFR-03)."
                );
            }
        }

        target.setStatus(newStatus);
        User saved = userRepository.save(target);
        return UserSummaryResponse.from(saved);
    }
}
