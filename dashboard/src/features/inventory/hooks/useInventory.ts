import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/ui/toast';
import {
  adjustStock,
  createWarehouse,
  fetchInventoryBalances,
  fetchInventoryLedger,
  fetchInventoryOverview,
  fetchWarehouses,
  receiveStock,
  updateWarehouse,
} from '../api/inventory.api';
import { inventoryKeys } from '../lib/query-keys';

export function useInventoryOverview(warehouseId?: number) {
  return useQuery({
    queryKey: inventoryKeys.overview(warehouseId),
    queryFn: () => fetchInventoryOverview(warehouseId),
  });
}

export function useInventoryBalances(
  page: number,
  limit: number,
  warehouseId?: number,
  search = '',
) {
  return useQuery({
    queryKey: inventoryKeys.balances(page, limit, warehouseId, search),
    queryFn: () => fetchInventoryBalances(page, limit, warehouseId, search),
  });
}

export function useInventoryLedger(page: number, limit: number, warehouseId?: number) {
  return useQuery({
    queryKey: inventoryKeys.ledger(page, limit, warehouseId),
    queryFn: () => fetchInventoryLedger(page, limit, warehouseId),
  });
}

export function useWarehouses() {
  return useQuery({
    queryKey: inventoryKeys.warehouses(),
    queryFn: fetchWarehouses,
  });
}

function useInventoryInvalidation() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
    ]);
}

export function useCreateWarehouse() {
  const invalidate = useInventoryInvalidation();
  return useMutation({
    mutationFn: createWarehouse,
    onSuccess: async () => {
      await invalidate();
      toast.add({ title: 'Warehouse created', description: 'The warehouse is now available.', type: 'success' });
    },
    onError: (error: Error) => {
      toast.add({ title: 'Warehouse creation failed', description: error.message, type: 'error' });
    },
  });
}

export function useUpdateWarehouse() {
  const invalidate = useInventoryInvalidation();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) =>
      updateWarehouse(id, data),
    onSuccess: async () => {
      await invalidate();
      toast.add({ title: 'Warehouse updated', description: 'The warehouse changes were saved.', type: 'success' });
    },
    onError: (error: Error) => {
      toast.add({ title: 'Warehouse update failed', description: error.message, type: 'error' });
    },
  });
}

export function useReceiveStock() {
  const invalidate = useInventoryInvalidation();
  return useMutation({
    mutationFn: receiveStock,
    onSuccess: async () => {
      await invalidate();
      toast.add({ title: 'Stock received', description: 'Inventory balances and the ledger were updated.', type: 'success' });
    },
    onError: (error: Error) => {
      toast.add({ title: 'Stock receiving failed', description: error.message, type: 'error' });
    },
  });
}

export function useAdjustStock() {
  const invalidate = useInventoryInvalidation();
  return useMutation({
    mutationFn: adjustStock,
    onSuccess: async () => {
      await invalidate();
      toast.add({ title: 'Stock adjusted', description: 'The inventory adjustment was posted.', type: 'success' });
    },
    onError: (error: Error) => {
      toast.add({ title: 'Stock adjustment failed', description: error.message, type: 'error' });
    },
  });
}
