package com.rbac.dashboard.repository;

import com.rbac.dashboard.entity.Role;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Integer> {

    Optional<Role> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    List<Role> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = "permissions")
    List<Role> findAllWithPermissionsByOrderByIdAsc();

    @EntityGraph(attributePaths = "permissions")
    Optional<Role> findWithPermissionsById(Integer id);
}
