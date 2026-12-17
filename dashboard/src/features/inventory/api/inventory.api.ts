import { api } from '@/api/client';
import type {
  ApiSuccess,
  PaginatedResponse,
} from '@/types/api';
import type {
  InventoryBalance,
  InventoryLedgerEntry,
  InventoryOverview,
  Warehouse,
} from '../types/inventory';

export const fetchInventoryOverview = (warehouseId?: number) =>
  api.get<never, ApiSuccess<InventoryOverview>>('/dashboard/inventory/overview', {
    params: warehouseId ? { warehouseId } : undefined,
  });

export const fetchInventoryBalances = (
  page = 1,
  limit = 20,
  warehouseId?: number,
  search = '',
) =>
  api.get<never, PaginatedResponse<InventoryBalance>>('/dashboard/inventory/balances', {
    params: {
      page,
      limit,
      ...(warehouseId ? { warehouseId } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    },
  });

export const fetchInventoryLedger = (page = 1, limit = 20, warehouseId?: number) =>
  api.get<never, PaginatedResponse<InventoryLedgerEntry>>('/dashboard/inventory/ledger', {
    params: {
      page,
      limit,
      ...(warehouseId ? { warehouseId } : {}),
    },
  });

export const fetchWarehouses = () =>
  api.get<never, ApiSuccess<Warehouse[]>>('/dashboard/inventory/warehouses');

export const createWarehouse = (data: Partial<Warehouse>) =>
  api.post<never, ApiSuccess<Warehouse>>('/dashboard/inventory/warehouses', data);

export const updateWarehouse = (id: number, data: Partial<Warehouse> | Record<string, unknown>) =>
  api.put<never, ApiSuccess<Warehouse>>(`/dashboard/inventory/warehouses/${id}`, data);

export const receiveStock = (data: Record<string, unknown>) =>
  api.post<never, ApiSuccess<unknown>>('/dashboard/inventory/receive', data);

export const adjustStock = (data: Record<string, unknown>) =>
  api.post<never, ApiSuccess<unknown>>('/dashboard/inventory/adjust', data);
