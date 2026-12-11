-- =============================================================================
-- RBAC Dashboard Database Schema (MySQL 8.0)
-- Enforces Principle of Least Privilege (PoLP), referential integrity,
-- fast permission lookup indexes (<20 ms target), and append-only audit logs.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS rbac_dashboard
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE rbac_dashboard;

-- -----------------------------------------------------------------------------
-- 1. Roles
-- System roles are seeded with deterministic IDs (1..5):
--   1 = Super Admin, 2 = Admin, 3 = Manager, 4 = Editor, 5 = Viewer
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_roles_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. Permissions (Modular permission key constants - NFR-06)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  perm_key VARCHAR(64) NOT NULL,
  module VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_permissions_key UNIQUE (perm_key),
  INDEX idx_permissions_module (module)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. Role-Permissions Mapping (2D Permissions Matrix)
-- Composite PK provides an indexed lookup path for real-time authorization.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT NOT NULL,
  permission_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_role_permissions_role
    FOREIGN KEY (role_id) REFERENCES roles(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_role_permissions_permission
    FOREIGN KEY (permission_id) REFERENCES permissions(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. Users
-- Enforces Viewer (role_id = 5) as the default role at the schema level.
-- ON DELETE RESTRICT prevents deleting any role currently assigned to users.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT NOT NULL DEFAULT 5,
  status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email),
  INDEX idx_users_role_status (role_id, status),
  CONSTRAINT fk_users_role
    FOREIGN KEY (role_id) REFERENCES roles(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. Access-Denied Audit Logs (Append-Only - FR-09, NFR-02)
-- Composite indexes support fast filtering by user, role, action, and date range.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS access_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  role_name VARCHAR(64) NOT NULL,
  attempted_action VARCHAR(100) NOT NULL,
  endpoint VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_access_logs_created_at (created_at),
  INDEX idx_access_logs_user_created (user_id, created_at),
  INDEX idx_access_logs_role_created (role_name, created_at),
  INDEX idx_access_logs_action_created (attempted_action, created_at),
  CONSTRAINT fk_access_logs_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. Immutability Triggers on access_logs (NFR-02 Defense-in-Depth)
-- Blocks any UPDATE or DELETE on historical access-denied audit entries.
-- -----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_access_logs_prevent_update;
DROP TRIGGER IF EXISTS trg_access_logs_prevent_delete;

DELIMITER $$

CREATE TRIGGER trg_access_logs_prevent_update
BEFORE UPDATE ON access_logs
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'NFR-02 Violation: access_logs records are append-only and cannot be modified.';
END$$

CREATE TRIGGER trg_access_logs_prevent_delete
BEFORE DELETE ON access_logs
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'NFR-02 Violation: access_logs records are append-only and cannot be deleted.';
END$$

DELIMITER ;
