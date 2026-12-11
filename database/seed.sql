-- =============================================================================
-- RBAC Dashboard Seed Data
-- Demo credentials for all 5 seeded accounts: Password123! (bcrypt cost = 12)
-- =============================================================================

USE rbac_dashboard;

-- -----------------------------------------------------------------------------
-- 1. System Roles (deterministic IDs 1..5; Viewer = 5 matches users.role_id DEFAULT)
-- -----------------------------------------------------------------------------
INSERT INTO roles (id, name, description, is_system) VALUES
  (1, 'Super Admin', 'Unrestricted system owner; immune to matrix edits and sole-account demotion.', TRUE),
  (2, 'Admin', 'Administrative access to manage users, custom roles, permissions matrix, and audit logs.', TRUE),
  (3, 'Manager', 'Can view users, approve financial batches, export reports, and inspect access-denied logs.', TRUE),
  (4, 'Editor', 'Can create and update standard records; cannot delete critical records or manage users.', TRUE),
  (5, 'Viewer', 'Default least-privilege role assigned upon registration; strictly read-only on non-sensitive views.', TRUE)
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  is_system = VALUES(is_system);

ALTER TABLE roles AUTO_INCREMENT = 6;

-- -----------------------------------------------------------------------------
-- 2. Modular Permission Keys (NFR-06)
-- -----------------------------------------------------------------------------
INSERT INTO permissions (id, perm_key, module, description) VALUES
  (1,  'USER_VIEW',     'Users',   'View paginated list of registered users and assigned roles'),
  (2,  'USER_MANAGE',   'Users',   'Reassign user roles and manage account status'),
  (3,  'ROLE_VIEW',     'Roles',   'View roles and the permissions matrix'),
  (4,  'ROLE_MANAGE',   'Roles',   'Create/delete custom roles and toggle permissions in the matrix'),
  (5,  'LOG_VIEW',      'Audit',   'View, search, and filter the access-denied audit log'),
  (6,  'RECORD_CREATE', 'Records', 'Create standard application records'),
  (7,  'RECORD_UPDATE', 'Records', 'Update existing application records'),
  (8,  'RECORD_DELETE', 'Records', 'Delete critical system records'),
  (9,  'DATA_EXPORT',   'Reports', 'Export sensitive datasets and CSV reports'),
  (10, 'BATCH_APPROVE', 'Finance', 'Approve financial batches and workflows')
ON DUPLICATE KEY UPDATE
  module = VALUES(module),
  description = VALUES(description);

ALTER TABLE permissions AUTO_INCREMENT = 11;

-- -----------------------------------------------------------------------------
-- 3. Default Role-Permission Mappings
-- -----------------------------------------------------------------------------
-- Super Admin (1): all permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- Admin (2): all permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions;

-- Manager (3): USER_VIEW, ROLE_VIEW, LOG_VIEW, RECORD_CREATE, RECORD_UPDATE, DATA_EXPORT, BATCH_APPROVE
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions
WHERE perm_key IN (
  'USER_VIEW',
  'ROLE_VIEW',
  'LOG_VIEW',
  'RECORD_CREATE',
  'RECORD_UPDATE',
  'DATA_EXPORT',
  'BATCH_APPROVE'
);

-- Editor (4): RECORD_CREATE, RECORD_UPDATE
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 4, id FROM permissions
WHERE perm_key IN ('RECORD_CREATE', 'RECORD_UPDATE');

-- Viewer (5): intentionally granted 0 privileged permissions (Principle of Least Privilege)

-- -----------------------------------------------------------------------------
-- 4. Pre-Hashed Demo Accounts (one per role; password: Password123!, bcrypt cost 12)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO users (email, password_hash, role_id, status) VALUES
  ('superadmin@rbac.local', '$2b$12$wF2oMI/ZhoKwob6VHsbJn.vBWMBR92OL7lDsQR6tvRzCYHNhjd3W6', 1, 'ACTIVE'),
  ('admin@rbac.local',      '$2b$12$mtpYCSrvKieDO18wqiUnHuqByTh9qcAfUHIrYVFG5Bep2lyPHUtrW', 2, 'ACTIVE'),
  ('manager@rbac.local',    '$2b$12$ijapUo4iJpDKWcDy6Uyuge/bIVtnlQSQitw3UHo1YrzOIA6RMOPUW', 3, 'ACTIVE'),
  ('editor@rbac.local',     '$2b$12$s6/4MYwHHHXn1B8NcnV.jeVy7yqozj2FgsXzZzdgrQv19n8y8BgOG', 4, 'ACTIVE'),
  ('viewer@rbac.local',     '$2b$12$38ucqNm8tkuTdO0xVid.bOLfABRTbndVDYGKIlv5upEdRdOEjJ79i', 5, 'ACTIVE');
