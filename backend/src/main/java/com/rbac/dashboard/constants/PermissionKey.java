package com.rbac.dashboard.constants;

import java.util.Set;

/**
 * Modular permission key constants (NFR-06) matching permissions.perm_key in MySQL.
 * Kept as compile-time String constants for use in @PreAuthorize expressions.
 */
public final class PermissionKey {

    private PermissionKey() {
    }

    public static final String USER_VIEW = "USER_VIEW";
    public static final String USER_MANAGE = "USER_MANAGE";
    public static final String ROLE_VIEW = "ROLE_VIEW";
    public static final String ROLE_MANAGE = "ROLE_MANAGE";
    public static final String LOG_VIEW = "LOG_VIEW";
    public static final String RECORD_CREATE = "RECORD_CREATE";
    public static final String RECORD_UPDATE = "RECORD_UPDATE";
    public static final String RECORD_DELETE = "RECORD_DELETE";
    public static final String DATA_EXPORT = "DATA_EXPORT";
    public static final String BATCH_APPROVE = "BATCH_APPROVE";

    public static final Set<String> ALL = Set.of(
            USER_VIEW,
            USER_MANAGE,
            ROLE_VIEW,
            ROLE_MANAGE,
            LOG_VIEW,
            RECORD_CREATE,
            RECORD_UPDATE,
            RECORD_DELETE,
            DATA_EXPORT,
            BATCH_APPROVE
    );
}
