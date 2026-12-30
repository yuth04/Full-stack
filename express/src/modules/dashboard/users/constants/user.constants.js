"use strict";

const PROTECTED_ROLES = ["super-admin", "super_admin", "super admin"];

const USER_SEARCH_FIELDS = [
    "firstName",
    "lastName",
    "email",
    "phone",
];

const USER_SORT_FIELDS = [
    "createdAt",
    "updatedAt",
    "firstName",
    "lastName",
    "email",
];

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const normalizeRoleName = (name) =>
    String(name || "")
        .trim()
        .toLowerCase();

const isSuperAdmin = (roleName) =>
    PROTECTED_ROLES.includes(normalizeRoleName(roleName));

module.exports = {
    PROTECTED_ROLES,
    USER_SEARCH_FIELDS,
    USER_SORT_FIELDS,
    DEFAULT_PAGE,
    DEFAULT_LIMIT,
    MAX_LIMIT,
    normalizeRoleName,
    isSuperAdmin,
};