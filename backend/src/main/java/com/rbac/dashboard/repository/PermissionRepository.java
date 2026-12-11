package com.rbac.dashboard.repository;

import com.rbac.dashboard.entity.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PermissionRepository extends JpaRepository<Permission, Integer> {

    Optional<Permission> findByPermKey(String permKey);

    List<Permission> findAllByOrderByModuleAscIdAsc();

    @Query(value = """
            SELECT p.perm_key
            FROM permissions p
            JOIN role_permissions rp ON rp.permission_id = p.id
            WHERE rp.role_id = :roleId
            ORDER BY p.id ASC
            """, nativeQuery = true)
    List<String> findPermKeysByRoleId(@Param("roleId") Integer roleId);
}
