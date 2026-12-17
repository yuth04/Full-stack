"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Printer, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { useConfirmOrderPayment, useOrder, useUpdateOrderStatus } from "../hooks/useOrders";
import { OrderAddressCard } from "./OrderAddressCard";
import { OrderFinancialSummary } from "./OrderFinancialSummary";
import { OrderItemsTable } from "./OrderItemsTable";
import { OrderPaymentHistory } from "./OrderPaymentHistory";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { PaymentStatusBadge } from "./PaymentStatusBadge";
import { RecordPaymentDialog } from "./RecordPaymentDialog";

export function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  const query = useOrder(orderId);
  const { can } = usePermissions();
  const statusMutation = useUpdateOrderStatus(orderId);
  const confirmMutation = useConfirmOrderPayment(orderId);
  const [paymentDialogOpen, setPaymentDialogOpen] = React.useState(false);
  const order = query.data?.data;
  const addresses = order?.addresses ?? [];
  const payments = order?.payments;
  const canReadPayments = can("payment.read") && Array.isArray(order?.payments);
  const completedPayments = (payments ?? []).some(
    (payment) => payment.status === "completed",
  );
  const canCancel = order &&
    can("order.update") &&
    ["pending", "processing"].includes(order.status) &&
    order.paymentStatus === "unpaid" &&
    !completedPayments;

  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    return (
      <main className="p-6">
        <Alert variant="destructive">
          <AlertTitle>Invalid order</AlertTitle>
          <AlertDescription>The order ID in this URL is not valid.</AlertDescription>
        </Alert>
      </main>
    );
  }

  if (query.isLoading) {
    return (
      <main className="space-y-4 p-4 sm:p-6">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-44 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </main>
    );
  }

  if (query.isError || !order) {
    return (
      <main className="p-4 sm:p-6">
        <Alert variant="destructive">
          <AlertTitle>Unable to load order</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{query.error?.message ?? "Order not found."}</span>
            <Button variant="outline" onClick={() => query.refetch()}>
              <RefreshCw className="mr-2 size-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  const updateStatus = (status: "processing" | "completed" | "cancelled") => {
    if (status === "cancelled" && !window.confirm(
      "Cancel this unpaid order and reverse its inventory movement?",
    )) {
      return;
    }
    statusMutation.mutate(status);
  };

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/orders" />}
          >
            <ArrowLeft className="mr-2 size-4" />
            Orders
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{order.orderNumber}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Created {order.createdAt}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {can("order.update") && order.status === "pending" && (
            <Button
              variant="outline"
              disabled={statusMutation.isPending}
              onClick={() => updateStatus("processing")}
            >
              Mark processing
            </Button>
          )}
          {can("order.update") && order.status !== "completed" &&
            order.status !== "cancelled" && order.paymentStatus === "paid" && (
              <Button
                disabled={statusMutation.isPending}
                onClick={() => updateStatus("completed")}
              >
                Complete order
              </Button>
            )}
          {canCancel && (
            <Button
              variant="destructive"
              disabled={statusMutation.isPending}
              onClick={() => updateStatus("cancelled")}
            >
              Cancel order
            </Button>
          )}
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="mr-2 size-4" />
            Print
          </Button>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InfoCard title="Order type" value={order.orderType.toUpperCase()} />
        <InfoCard
          title="Customer"
          value={order.customer
            ? `${order.customer.firstName} ${order.customer.lastName}`
            : "Walk-in"}
          detail={order.customer?.email}
        />
        <InfoCard
          title="Cashier"
          value={order.cashier
            ? `${order.cashier.firstName} ${order.cashier.lastName}`
            : "Unavailable"}
        />
        <InfoCard
          title="Warehouse"
          value={order.warehouse?.name ?? "Unavailable"}
          detail={order.warehouse?.code}
        />
      </div>

      <OrderItemsTable items={order.items ?? []} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-4">
          {addresses.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {addresses.map((address) => (
                <OrderAddressCard
                  key={`${order.id}:${address.addressType}`}
                  address={address}
                />
              ))}
            </div>
          )}
          {order.notes && (
            <Card>
              <CardHeader><CardTitle className="text-base">Order notes</CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {order.notes}
              </CardContent>
            </Card>
          )}
          {canReadPayments && payments ? (
            <OrderPaymentHistory
              payments={payments}
              canConfirm={can("payment.confirm")}
              confirmingPaymentId={confirmMutation.isPending
                ? confirmMutation.variables
                : null}
              onConfirm={(paymentId) => confirmMutation.mutate(paymentId)}
            />
          ) : (
            <Card>
              <CardHeader><CardTitle className="text-base">Payment history</CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Payment history is unavailable to your role.
              </CardContent>
            </Card>
          )}
        </section>
        <aside className="space-y-4">
          <OrderFinancialSummary order={order} canReadPayments={canReadPayments} />
          {can("payment.create") &&
            order.status !== "completed" &&
            order.status !== "cancelled" && (
              <Button className="w-full" onClick={() => setPaymentDialogOpen(true)}>
                Record payment
              </Button>
            )}
          <Button
            className="w-full"
            variant="outline"
            disabled={query.isFetching}
            onClick={() => query.refetch()}
          >
            <RefreshCw className="mr-2 size-4" />
            Refresh details
          </Button>
        </aside>
      </div>

      <RecordPaymentDialog
        orderId={order.id}
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
      />
    </main>
  );
}

function InfoCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: string;
  detail?: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="truncate font-medium">{value}</p>
        {detail && <p className="truncate text-xs text-muted-foreground">{detail}</p>}
      </CardContent>
    </Card>
  );
}
