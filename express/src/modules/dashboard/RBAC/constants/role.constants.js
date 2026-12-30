"use strict";

const ROLE_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,49}$/;

const ROLE_MESSAGES = {
    LIST_SUCCESS: "Roles retrieved successfully.",
    GET_SUCCESS: "Role retrieved successfully.",
    NOT_FOUND: "Role not found.",
    INVALID_ID: "Invalid role ID.",
    INVALID_NAME:
        "Role name must start with a letter and contain only lowercase letters, numbers, hyphens, or underscores.",
    INVALID_DESCRIPTION: "Description must be 255 characters or fewer.",
    INVALID_IS_ACTIVE: "isActive must be a boolean.",
    NO_UPDATE_FIELDS: "At least one role field is required.",
    NAME_EXISTS: "A role with this name already exists.",
    CREATE_SUCCESS: "Role created successfully.",
    UPDATE_SUCCESS: "Role updated successfully.",
    DELETE_SUCCESS: "Role deleted successfully.",
    PERMISSIONS_UPDATE_SUCCESS: "Role permissions updated successfully.",
    PROTECTED_ROLE: "The protected system role cannot be changed.",
    PROTECTED_ROLE_DELETE: "The protected system role cannot be deleted.",
    PROTECTED_PERMISSIONS:
        "The protected system role permissions cannot be changed.",
    ROLE_ASSIGNED_DEACTIVATE: "A role assigned to users cannot be deactivated.",
    ROLE_ASSIGNED_DELETE:
        "This role is assigned to users and cannot be deleted.",
    INVALID_PERMISSION_IDS:
        "permissionIds must be an array of positive integer IDs.",
    PERMISSION_NOT_FOUND: "One or more permissions do not exist.",
    PERMISSION_GRANT_FORBIDDEN:
        "You cannot grant permissions that you do not have.",
    SYSTEM_PERMISSION_NON_DELEGABLE:
        "The system permission cannot be assigned to another role.",
    STAFF_CACHE_FAIL: (action) =>
        `The role was saved, but staff cache invalidation failed. Refresh after cache service recovery.`,
    FAILED_LIST: "Failed to retrieve roles.",
    FAILED_GET: "Failed to retrieve role.",
    FAILED_CREATE: "Failed to create role.",
    FAILED_UPDATE: "Failed to update role.",
    FAILED_DELETE: "Failed to delete role.",
    FAILED_UPDATE_PERMISSIONS: "Failed to update role permissions.",
};

const PERMISSION_MESSAGES = {
    LIST_SUCCESS: "Permissions retrieved successfully.",
    GROUPED_SUCCESS: "Grouped permissions retrieved successfully.",
    FAILED_LIST: "Failed to retrieve permissions.",
    FAILED_GROUPED: "Failed to retrieve grouped permissions.",
};

const STAFF_ROLE_MESSAGES = {
    INVALID_USER_ID: "Invalid user ID.",
    INVALID_ROLE_ID: "roleId must be a positive integer.",
    USER_NOT_FOUND: "User not found.",
    ROLE_UNAVAILABLE: "The selected role is unavailable.",
    SELF_ROLE_FORBIDDEN: "You cannot change your own role.",
    ROLE_ASSIGNMENT_FORBIDDEN:
        "You cannot assign a role with permissions you do not have.",
    ASSIGN_SUCCESS: "User role assigned successfully.",
    FAILED_ASSIGN: "Failed to assign role.",
    STAFF_CACHE_FAIL:
        "The role was saved, but staff cache invalidation failed. Refresh after cache service recovery.",
};

module.exports = {
    ROLE_NAME_PATTERN,
    ROLE_MESSAGES,
    PERMISSION_MESSAGES,
    STAFF_ROLE_MESSAGES,
};