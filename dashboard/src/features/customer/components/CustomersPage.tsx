'use client';

import React, { useState, useDeferredValue } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AddCustomerDialog } from './AddCustomerDialog';
import { CustomerStats } from './CustomerStats';
import { CustomerTable } from './CustomerTable';
import {
  useCustomerStats,
  useCustomers,
  useCreateCustomer,
  useDeleteCustomer,
} from '../hooks/useCustomer';
import type {
  CustomerStatus,
  CreateCustomerInput,
} from '../types/customer.types';

export function CustomersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerStatus>('All');
  const deferredSearch = useDeferredValue(search);

  const { data: stats } = useCustomerStats();

  const { data: listData } = useCustomers({
    search: deferredSearch || undefined,
    status: statusFilter,
    limit: 20,
  });

  const createMutation = useCreateCustomer();
  const deleteMutation = useDeleteCustomer();

  const handleAdd = async (input: CreateCustomerInput) => {
    await createMutation.mutateAsync(input);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this customer?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-serif font-semibold tracking-tight">
              Customers
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your customers, view order activity, and track account status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <AddCustomerDialog onAdd={handleAdd} />
          </div>
        </div>

        <CustomerStats
          total={stats?.total ?? 0}
          active={stats?.active ?? 0}
          pending={stats?.pending ?? 0}
          revenue={stats?.revenue ?? 0}
        />

        <CustomerTable
          customers={listData?.items ?? []}
          totalCount={listData?.total ?? 0}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}