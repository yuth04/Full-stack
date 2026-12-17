export const ROOT_PERMISSION = "role.assign_unheld_permissions";
export const ROLE_MANAGEMENT_PERMISSION = "role.assign_permissions";

export interface Permission {
  id: number;
  name: string;
  description: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PermissionGroup {
  module: string;
  permissions: Permission[];
}

export interface ManagedRole {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  permissions: Permission[];
  permissionIds: number[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RoleInput {
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface RoleUpdateInput {
  name?: string;
  description?: string | null;
  isActive?: boolean;
}
