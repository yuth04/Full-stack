export const inventoryKeys = {
  all: ['inventory'] as const,
  overview: (warehouseId?: number) =>
    [...inventoryKeys.all, 'overview', warehouseId ?? 'all'] as const,
  balances: (page: number, limit: number, warehouseId?: number, search?: string) =>
    [...inventoryKeys.all, 'balances', page, limit, warehouseId ?? 'all', search ?? ''] as const,
  ledger: (page: number, limit: number, warehouseId?: number) =>
    [...inventoryKeys.all, 'ledger', page, limit, warehouseId ?? 'all'] as const,
  warehouses: () => [...inventoryKeys.all, 'warehouses'] as const,
};
