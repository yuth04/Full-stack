import type {
  CreateCustomerInput,
  Customer,
  CustomerQueryParams,
  CustomerStatsData,
} from '../types/customer.types';

const API_BASE = '/api/customers';

/**
 * Maps your backend Customer payload → UI Customer shape.
 */
function mapCustomer(raw: any): Customer {
  const first = raw.firstName ?? '';
  const last = raw.lastName ?? '';
  const fullName = raw.fullName || [first, last].filter(Boolean).join(' ') || 'Unknown';

  let status: Customer['status'] = 'Inactive';
  if (raw.status === 'Active' || raw.status === 'Pending' || raw.status === 'Inactive') {
    status = raw.status;
  } else if (raw.isActive) {
    status = raw.emailVerified === false || raw.isApproved === false ? 'Pending' : 'Active';
  }

  return {
    id: raw.customerCode || `CUST-${String(raw.id).padStart(4, '0')}`,
    name: fullName,
    email: raw.email ?? '',
    phone: raw.phone ?? '',
    orders: raw.ordersCount ?? raw.orders?.length ?? 0,
    spent: Number(raw.totalSpent ?? 0),
    status,
    joined: new Date(raw.joinedAt ?? raw.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
  };
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });

  const json = await res.json().catch(() => null);
  if (!res.ok || json?.success === false) {
    throw new Error(json?.message || `Request failed (${res.status})`);
  }
  return (json?.data ?? json) as T;
}

export const customerApi = {
  async getStats(): Promise<CustomerStatsData> {
    const data = await request<any>(`${API_BASE}/stats`);
    return {
      total: data.total ?? 0,
      active: data.active ?? 0,
      pending: data.pending ?? 0,
      revenue: Number(data.totalRevenue ?? 0),
    };
  },

  async list(params: CustomerQueryParams = {}): Promise<{ items: Customer[]; total: number }> {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));

    const data = await request<any>(
      qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE
    );

    const items: Customer[] = (data.items ?? []).map(mapCustomer);
    const total = data.pagination?.total ?? items.length;
    return { items, total };
  },

  async create(input: CreateCustomerInput): Promise<Customer> {
    const [firstName, ...rest] = input.name.trim().split(/\s+/);
    const lastName = rest.join(' ');

    const raw = await request<any>(API_BASE, {
      method: 'POST',
      body: JSON.stringify({
        firstName,
        lastName,
        email: input.email.trim().toLowerCase(),
        phone: input.phone?.trim() || undefined,
      }),
    });

    return mapCustomer(raw.customer ?? raw);
  },

  async remove(id: string): Promise<void> {
    // Extract numeric id from "CUST-1001" if backend expects numeric PK
    const numericId = Number(id.replace(/^CUST-/i, '')) || id;
    await request(`${API_BASE}/${numericId}`, { method: 'DELETE' });
  },
};