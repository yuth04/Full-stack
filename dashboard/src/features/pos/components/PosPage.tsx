"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, ShoppingBag } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { formatCurrency } from "@/lib/utils";
import { usePosCart } from "../hooks/usePosCart";
import { usePosCatalog, usePosCheckout, usePosWarehouses } from "../hooks/usePos";
import type {
  PosCustomer,
  PosPaymentInput,
  PosWarehouse,
} from "../types/pos";
import { CartPanel } from "./CartPanel";
import { PaymentDialog } from "./PaymentDialog";
import { ProductGrid } from "./ProductGrid";
import { ProductSearchFilters } from "./ProductSearchFilters";
import { WarehouseLocationPicker } from "./WarehouseLocationPicker";

const EMPTY_WAREHOUSES: PosWarehouse[] = [];

export function PosPage() {
  const { can } = usePermissions();
  const cart = usePosCart();
  const warehousesQuery = usePosWarehouses();
  const checkout = usePosCheckout();
  const [selectedWarehouseId, setSelectedWarehouseId] = React.useState<number | null>(null);
  const [locationId, setLocationId] = React.useState("none");
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [customer, setCustomer] = React.useState<PosCustomer | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = React.useState(false);
  const [lastOrder, setLastOrder] = React.useState<{
    id: number;
    orderNumber: string;
    paymentStatus: string;
    totals: { totalAmount: string } | null;
    pendingPaymentCount: number;
  } | null>(null);
  const idempotencyKey = React.useRef<string | null>(null);

  const warehouses = warehousesQuery.data?.data ?? EMPTY_WAREHOUSES;
  const warehouseId = selectedWarehouseId ??
    warehouses.find((warehouse) => warehouse.isDefault)?.id ??
    warehouses[0]?.id ??
    null;

  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const catalogQuery = usePosCatalog(
    {
      warehouseId: warehouseId ?? 0,
      locationId: locationId === "none" ? null : Number(locationId),
      ...(categoryId ? { categoryId: Number(categoryId) } : {}),
      search: debouncedSearch,
      page,
      limit: 24,
    },
    warehouseId !== null,
  );
  const catalog = catalogQuery.data;
  const items = catalog?.data ?? [];
  const canCheckout = can("order.create");

  const submitCheckout = (payments: PosPaymentInput[]) => {
    if (!warehouseId || !cart.lines.length) return;
    idempotencyKey.current ??= crypto.randomUUID();
    checkout.mutate(
      {
        idempotencyKey: idempotencyKey.current,
        data: {
          warehouseId,
          locationId: locationId === "none" ? null : Number(locationId),
          customerId: customer?.id ?? null,
          items: cart.lines.map((line) => ({
            productId: line.productId,
            variantId: line.variantId,
            quantity: line.quantity,
            discountAmount: line.discountAmount.toFixed(2),
          })),
          payments,
        },
      },
      {
        onSuccess: (response) => {
          setLastOrder({
            id: response.data.id,
            orderNumber: response.data.orderNumber,
            paymentStatus: response.data.paymentStatus,
            totals: response.data.totals,
            pendingPaymentCount: response.data.payments?.filter(
              (payment) => payment.status === "pending",
            ).length ?? 0,
          });
          cart.clearCart();
          setCustomer(null);
          setPaymentDialogOpen(false);
          idempotencyKey.current = null;
        },
      },
    );
  };

  const pagination = catalog?.pagination;

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="size-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Point of Sale</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Build a cart and submit a server-validated order.
          </p>
        </div>
        {can("order.read") && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/orders" />}
          >
            View orders
          </Button>
        )}
      </header>

      {lastOrder && (
        <Alert>
          <ShoppingBag className="size-4" />
          <AlertTitle>Order {lastOrder.orderNumber} created</AlertTitle>
          <AlertDescription className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {lastOrder.totals
                ? formatCurrency(lastOrder.totals.totalAmount)
                : "Order total unavailable"}
              {" · "}
              Payment status: {lastOrder.paymentStatus.replace(/_/g, " ")}
              {lastOrder.pendingPaymentCount > 0
                ? ` · ${lastOrder.pendingPaymentCount} payment(s) awaiting confirmation`
                : ""}
            </span>
            {can("order.read") && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href={`/orders/${lastOrder.id}`} />}
              >
                Open order
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      {warehousesQuery.isError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Unable to load POS warehouses</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{warehousesQuery.error.message}</span>
            <Button variant="outline" size="sm" onClick={() => warehousesQuery.refetch()}>
              <RefreshCw className="mr-2 size-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Stock position</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <WarehouseLocationPicker
                  warehouses={warehouses}
                  warehouseId={warehouseId}
                  locationId={locationId}
                  disabled={cart.lines.length > 0 || warehousesQuery.isLoading}
                  onWarehouseChange={(id) => {
                    setSelectedWarehouseId(id);
                    setLocationId("none");
                    setPage(1);
                  }}
                  onLocationChange={(id) => {
                    setLocationId(id);
                    setPage(1);
                  }}
                />
                {cart.lines.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Clear the cart before changing warehouse or stock location.
                  </p>
                )}
              </CardContent>
            </Card>

            <ProductSearchFilters
              search={search}
              categoryId={categoryId}
              categories={catalog?.categories ?? []}
              onSearchChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              onCategoryChange={(value) => {
                setCategoryId(value);
                setPage(1);
              }}
            />

            {warehousesQuery.isLoading || catalogQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-72 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : catalogQuery.isError ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Unable to load products</AlertTitle>
                <AlertDescription className="flex items-center justify-between gap-3">
                  <span>{catalogQuery.error.message}</span>
                  <Button variant="outline" size="sm" onClick={() => catalogQuery.refetch()}>
                    <RefreshCw className="mr-2 size-4" />
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <ProductGrid items={items} onAdd={cart.addItem} />
                {pagination && pagination.last_page > 1 && (
                  <div className="flex items-center justify-between border-t pt-4 text-sm">
                    <span className="text-muted-foreground">
                      Page {pagination.current_page} of {pagination.last_page}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!pagination.has_previous_page}
                        onClick={() => setPage((current) => Math.max(current - 1, 1))}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!pagination.has_next_page}
                        onClick={() => setPage((current) => current + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          <CartPanel
            lines={cart.lines}
            totals={cart.totals}
            customer={customer}
            canReadCustomers={can("customer.read")}
            canApplyDiscount={can("order.discount.apply")}
            canCheckout={canCheckout}
            isPending={checkout.isPending}
            onCustomerChange={setCustomer}
            onQuantityChange={cart.setQuantity}
            onDiscountChange={cart.setDiscount}
            onRemove={cart.removeItem}
            onClear={cart.clearCart}
            onCheckout={() => setPaymentDialogOpen(true)}
          />
        </div>
      )}

      {!warehousesQuery.isLoading && !warehousesQuery.isError && !warehouses.length && (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No active warehouse is available for POS checkout.
          </CardContent>
        </Card>
      )}

      {paymentDialogOpen && (
        <PaymentDialog
          open={paymentDialogOpen}
          total={cart.totals.total}
          isPending={checkout.isPending}
          onOpenChange={setPaymentDialogOpen}
          onConfirm={submitCheckout}
        />
      )}
    </main>
  );
}
