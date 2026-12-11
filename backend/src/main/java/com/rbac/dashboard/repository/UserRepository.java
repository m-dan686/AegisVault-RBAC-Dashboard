package com.rbac.dashboard.repository;

import com.rbac.dashboard.entity.User;
import com.rbac.dashboard.entity.UserStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer>, JpaSpecificationExecutor<User> {

    @EntityGraph(attributePaths = "role")
    Optional<User> findByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = "role")
    Optional<User> findWithRoleById(Integer id);

    @Override
    @EntityGraph(attributePaths = "role")
    @NonNull
    Page<User> findAll(@Nullable Specification<User> spec, @NonNull Pageable pageable);

    boolean existsByEmailIgnoreCase(String email);

    /**
     * Single indexed query joining users -> roles -> role_permissions -> permissions
     * for sub-20 ms real-time permission evaluation (FR-08, NFR-04).
     */
    @Query(value = """
            SELECT EXISTS(
                SELECT 1
                FROM users u
                JOIN roles r ON r.id = u.role_id
                JOIN role_permissions rp ON rp.role_id = r.id
                JOIN permissions p ON p.id = rp.permission_id
                WHERE u.id = :userId
                  AND u.status = 'ACTIVE'
                  AND p.perm_key = :permKey
            )
            """, nativeQuery = true)
    long existsPermissionMatch(@Param("userId") Long userId, @Param("permKey") String permKey);

    default boolean existsPermissionForUser(Long userId, String permKey) {
        if (userId == null || permKey == null) {
            return false;
        }
        return existsPermissionMatch(userId, permKey) > 0;
    }

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.role.id = :roleId AND u.status = :status")
    List<User> findByRoleIdAndStatusForUpdate(@Param("roleId") Integer roleId, @Param("status") UserStatus status);

    @Modifying
    @Query("UPDATE User u SET u.role.id = :fallbackRoleId WHERE u.role.id = :oldRoleId")
    int reassignRoleBulk(@Param("oldRoleId") Integer oldRoleId, @Param("fallbackRoleId") Integer fallbackRoleId);
}
