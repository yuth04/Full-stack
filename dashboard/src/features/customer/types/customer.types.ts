export interface CustomerRole {
  id: number;
  name: string;
}

export interface Customer {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  roleId: number;
  phone: string | null;
  avatar?: string | null;
  isActive: boolean;
  googleId: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  role: CustomerRole | null;
}

export type CustomerStatus = "Active" | "Inactive";

export interface UpdateCustomerStatusInput {
  isActive: boolean;
}

export interface CustomerDetail extends Customer {
  stats?: {
    totalOrders?: number;
    totalSpent?: number;
    lastOrderAt?: string | null;
  };
}

export interface FetchCustomersParams {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
}