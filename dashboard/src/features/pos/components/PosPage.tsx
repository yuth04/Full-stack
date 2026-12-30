"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Laptop,
  RefreshCw,
  ShoppingCart,
  Store,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/components/ui/drawer";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { formatCurrency } from "@/lib/utils";
import { usePosCart } from "../hooks/usePosCart";
import {
  usePosCatalog,
  usePosCheckout,
  usePosWarehouses,
} from "../hooks/usePos";
import type { PosPaymentInput, PosWarehouse } from "../types/pos";
import { CartPanel } from "./CartPanel";
import { PaymentDialog } from "./PaymentDialog";
import { ProductGrid } from "./ProductGrid";
import { ProductSearchFilters } from "./ProductSearchFilters";

const EMPTY_WAREHOUSES: PosWarehouse[] = [];

export function PosPage() {
  const { can } = usePermissions();
  const cart = usePosCart();
  const warehousesQuery = usePosWarehouses();
  const checkout = usePosCheckout();
  const [selectedWarehouseId, setSelectedWarehouseId] =
    React.useState<number | null>(null);
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [cartDrawerOpen, setCartDrawerOpen] = React.useState(false);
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
  const activeWarehouse =
    warehouses.find((warehouse) => warehouse.id === selectedWarehouseId) ??
    warehouses.find((warehouse) => warehouse.isDefault) ??
    warehouses[0] ??
    null;
  const warehouseId = activeWarehouse?.id ?? null;

  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const catalogQuery = usePosCatalog(
    {
      warehouseId: warehouseId ?? 0,
      locationId: null,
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
  const cartCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

  const submitCheckout = (payments: PosPaymentInput[]) => {
    if (!warehouseId || !cart.lines.length) return;
    idempotencyKey.current ??= crypto.randomUUID();
    checkout.mutate(
      {
        idempotencyKey: idempotencyKey.current,
        data: {
          warehouseId,
          locationId: null,
          // no customerId — walk-in only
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
            pendingPaymentCount:
              response.data.payments?.filter(
                (payment) => payment.status === "pending",
              ).length ?? 0,
          });
          cart.clearCart();
          setPaymentDialogOpen(false);
          idempotencyKey.current = null;
          catalogQuery.refetch();
        },
      },
    );
  };

  const pagination = catalog?.pagination;

  const cartPanel = (
    <CartPanel
      lines={cart.lines}
      totals={cart.totals}
      canApplyDiscount={can("order.discount.apply")}
      canCheckout={canCheckout}
      isPending={checkout.isPending}
      onQuantityChange={cart.setQuantity}
      onDiscountChange={cart.setDiscount}
      onRemove={cart.removeItem}
      onClear={cart.clearCart}
      onCheckout={() => {
        setCartDrawerOpen(false);
        setPaymentDialogOpen(true);
      }}
    />
  );

  return (
    <main className="flex h-[calc(100dvh-0px)] flex-col overflow-hidden">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b bg-background px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Laptop className="size-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight">
              Point of Sale
            </h1>
            <p className="text-xs text-muted-foreground">
              Walk-in sales · server-validated checkout
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {activeWarehouse && (
            <Badge variant="secondary" className="gap-1.5 font-normal">
              <Store className="size-3" />
              {activeWarehouse.name}
            </Badge>
          )}
          {can("order.read") && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/orders" />}
            >
              Orders
            </Button>
          )}
        </div>
      </header>

      {lastOrder && (
        <div className="shrink-0 border-b bg-emerald-50 px-4 py-2 sm:px-6 dark:bg-emerald-950/30">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-emerald-600 text-white">
                Order {lastOrder.orderNumber}
              </Badge>
              <span className="text-muted-foreground">
                {lastOrder.totals
                  ? formatCurrency(lastOrder.totals.totalAmount)
                  : "Total unavailable"}
                {" · "}
                {lastOrder.paymentStatus.replace(/_/g, " ")}
                {lastOrder.pendingPaymentCount > 0
                  ? ` · ${lastOrder.pendingPaymentCount} pending`
                  : ""}
              </span>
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
          </div>
        </div>
      )}

      {warehousesQuery.isError ? (
        <div className="p-4 sm:p-6">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Unable to load POS warehouses</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>{warehousesQuery.error.message}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => warehousesQuery.refetch()}
              >
                <RefreshCw className="mr-2 size-4" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      ) : !warehousesQuery.isLoading && !warehouses.length ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <Card className="max-w-md p-8 text-center">
            <Store className="mx-auto mb-3 size-8 text-muted-foreground" />
            <p className="text-sm font-medium">No active warehouse available</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create or activate a warehouse to start selling.
            </p>
          </Card>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="flex min-h-0 flex-col">
            <div className="shrink-0 space-y-3 border-b bg-muted/20 p-4">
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
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-24 lg:pb-4">
              {warehousesQuery.isLoading || catalogQuery.isLoading ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-64 animate-pulse rounded-xl bg-muted"
                    />
                  ))}
                </div>
              ) : catalogQuery.isError ? (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertTitle>Unable to load products</AlertTitle>
                  <AlertDescription className="flex items-center justify-between gap-3">
                    <span>{catalogQuery.error.message}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => catalogQuery.refetch()}
                    >
                      <RefreshCw className="mr-2 size-4" />
                      Retry
                    </Button>
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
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
                          onClick={() =>
                            setPage((current) => Math.max(current - 1, 1))
                          }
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
                </div>
              )}
            </div>
          </section>

          <aside className="hidden min-h-0 flex-col bg-background lg:m-3 lg:flex lg:max-h-[calc(100dvh-6.5rem)] lg:self-start lg:overflow-hidden lg:rounded-xl lg:border">
            {cartPanel}
          </aside>
        </div>
      )}

      {!warehousesQuery.isError && warehouses.length > 0 && (
        <div className="fixed inset-x-4 bottom-4 z-40 lg:hidden">
          <Button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="flex h-12 w-full items-center justify-between rounded-2xl px-4 shadow-lg"
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <ShoppingCart className="size-4" />
              <span>View cart</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-foreground/20 px-1.5 text-xs tabular-nums">
                {cartCount}
              </span>
            </span>
            <span className="text-sm font-bold tabular-nums">
              {formatCurrency(cart.totals.total)}
            </span>
          </Button>
        </div>
      )}

      <Drawer open={cartDrawerOpen} onOpenChange={setCartDrawerOpen}>
        <DrawerContent className="flex max-h-[85dvh] flex-col lg:hidden">
          <DrawerTitle className="sr-only">Cart</DrawerTitle>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {cartPanel}
          </div>
        </DrawerContent>
      </Drawer>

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