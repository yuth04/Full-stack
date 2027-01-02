"use client";

import { useParams, useRouter } from "next/navigation";
import { CustomerDetail } from "@/features/customer/components/CustomerDetail";
import {
  useCustomer,
  useUpdateCustomerStatus,
} from "@/features/customer/hooks/useCustomer";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params?.id);

  const { data: customer, isLoading, isError } = useCustomer(id);
  const updateStatus = useUpdateCustomerStatus();

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
        <div className="h-40 animate-pulse rounded-xl border" />
      </main>
    );
  }

  if (isError || !customer) {
    return (
      <main className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Customer not found.</p>
          <button
            className="rounded border px-3 py-1 text-sm"
            onClick={() => router.push("/customers")}
          >
            Back to customers
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <CustomerDetail
        customer={customer}
        onBack={() => router.push("/customers")}
        onToggleStatus={(c) =>
          updateStatus.mutate({
            id: c.id,
            isActive: !c.isActive,
          })
        }
      />
    </main>
  );
}