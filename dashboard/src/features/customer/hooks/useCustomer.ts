'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customerApi } from '../api/customer.api';
import type { CreateCustomerInput, CustomerQueryParams } from '../types/customer.types';

export const customerKeys = {
  all: ['customers'] as const,
  stats: () => [...customerKeys.all, 'stats'] as const,
  list: (params: CustomerQueryParams) => [...customerKeys.all, 'list', params] as const,
};

export function useCustomerStats() {
  return useQuery({
    queryKey: customerKeys.stats(),
    queryFn: () => customerApi.getStats(),
  });
}

export function useCustomers(params: CustomerQueryParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customerApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCustomerInput) => customerApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => customerApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}