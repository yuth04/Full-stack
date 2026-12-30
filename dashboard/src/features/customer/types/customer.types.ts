export type CustomerStatus = 'Active' | 'Pending' | 'Inactive';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  spent: number;
  status: CustomerStatus;
  joined: string;
}

export interface CreateCustomerInput {
  name: string;
  email: string;
  phone?: string;
}

export interface CustomerStatsData {
  total: number;
  active: number;
  pending: number;
  revenue: number;
}

export interface CustomerQueryParams {
  search?: string;
  status?: 'All' | CustomerStatus;
  page?: number;
  limit?: number;
}