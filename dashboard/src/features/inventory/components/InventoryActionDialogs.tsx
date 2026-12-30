"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  useAdjustStock,
  useCreateWarehouse,
  useReceiveStock,
  useUpdateWarehouse,
} from "../hooks/useInventory";
import type { Product } from "@/features/products/types/product";
import type { Warehouse } from "../types/inventory";
import type { InventoryDialogName } from "./InventoryHeader";

interface InventoryActionDialogsProps {
  dialog: InventoryDialogName | null;
  warehouses: Warehouse[];
  products: Product[];
  productsError?: string;
  productsLoading: boolean;
  selectedWarehouseId?: number;
  editingWarehouse: Warehouse | null;
  onClose: () => void;
}

export function InventoryActionDialogs({
  dialog,
  warehouses,
  products,
  productsError,
  productsLoading,
  selectedWarehouseId,
  editingWarehouse,
  onClose,
}: InventoryActionDialogsProps) {
  const [selectedProductId, setSelectedProductId] = React.useState<
    number | undefined
  >();
  const close = () => {
    setSelectedProductId(undefined);
    onClose();
  };

  return (
    <Dialog
      open={dialog !== null}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        {dialog === "receive" && (
          <ReceiveStockForm
            warehouses={warehouses}
            products={products}
            productsError={productsError}
            productsLoading={productsLoading}
            selectedWarehouseId={selectedWarehouseId}
            selectedProductId={selectedProductId}
            onProductChange={setSelectedProductId}
            onClose={close}
          />
        )}
        {dialog === "adjust" && (
          <AdjustStockForm
            warehouses={warehouses}
            products={products}
            productsError={productsError}
            productsLoading={productsLoading}
            selectedWarehouseId={selectedWarehouseId}
            selectedProductId={selectedProductId}
            onProductChange={setSelectedProductId}
            onClose={close}
          />
        )}
        {dialog === "warehouse" && <CreateWarehouseForm onClose={close} />}
        {dialog === "edit-warehouse" && editingWarehouse && (
          <EditWarehouseForm warehouse={editingWarehouse} onClose={close} />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface StockFormProps {
  warehouses: Warehouse[];
  products: Product[];
  productsError?: string;
  productsLoading: boolean;
  selectedWarehouseId?: number;
  selectedProductId?: number;
  onProductChange: (productId: number | undefined) => void;
  onClose: () => void;
}

function ProductSelect({
  products,
  selectedProductId,
  onProductChange,
}: Pick<StockFormProps, "products" | "selectedProductId" | "onProductChange">) {
  const selectedProduct = products.find(
    (product) => product.id === selectedProductId,
  );

  return (
    <>
      <label className="block space-y-1 text-sm">
        <span>Product</span>
        <select
          className="h-10 w-full rounded-md border bg-background px-3"
          name="productId"
          required
          value={selectedProductId ?? ""}
          onChange={(event) =>
            onProductChange(Number(event.target.value) || undefined)
          }
        >
          <option value="">Select product</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.productName}
            </option>
          ))}
        </select>
      </label>
      {!!selectedProduct?.variants.length && (
        <label className="block space-y-1 text-sm">
          <span>Variant</span>
          <select
            key={selectedProductId}
            className="h-10 w-full rounded-md border bg-background px-3"
            name="variantId"
            defaultValue=""
          >
            <option value="">Product-level (unvaried stock)</option>
            {selectedProduct.variants.map((variant) => (
              <option key={variant.id} value={variant.id}>
                {variant.variantName}
                {variant.sku ? ` · ${variant.sku}` : ""}
              </option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}

function WarehouseSelect({
  warehouses,
  selectedWarehouseId,
}: Pick<StockFormProps, "warehouses" | "selectedWarehouseId">) {
  return (
    <label className="block space-y-1 text-sm">
      <span>Warehouse</span>
      <select
        className="h-10 w-full rounded-md border bg-background px-3"
        name="warehouseId"
        required
        defaultValue={selectedWarehouseId ?? ""}
      >
        <option value="">Select warehouse</option>
        {warehouses.map((warehouse) => (
          <option key={warehouse.id} value={warehouse.id}>
            {warehouse.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function ProductsError({ error }: { error?: string }) {
  return error ? (
    <p role="alert" className="text-sm text-destructive">
      {error}
    </p>
  ) : null;
}

function SubmitError({ error }: { error: Error | null }) {
  return error ? (
    <p
      role="alert"
      className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
    >
      {error.message}
    </p>
  ) : null;
}

function ReceiveStockForm(props: StockFormProps) {
  const mutation = useReceiveStock();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const productId = Number(form.get("productId"));
    const product = props.products.find((item) => item.id === productId);
    const variantId = String(form.get("variantId") || "");
    const referenceNumber = String(form.get("referenceNumber") || "").trim();
    if (!product || !referenceNumber) return;
    mutation.mutate(
      {
        productId,
        variantId: variantId ? Number(variantId) : null,
        warehouseId: Number(form.get("warehouseId")),
        quantity: Number(form.get("quantity")),
        unitCost: Number(form.get("unitCost")),
        batchNumber: String(form.get("batchNumber") || "").trim() || undefined,
        referenceNumber,
        idempotencyKey: `receive-${crypto.randomUUID()}`,
        notes: String(form.get("notes") || ""),
      },
      { onSuccess: props.onClose },
    );
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Receive stock</DialogTitle>
        <DialogDescription>
          Posts received quantities to a warehouse balance and records the
          movement in the inventory ledger.
        </DialogDescription>
      </DialogHeader>
      <ProductsError error={props.productsError} />
      <form className="space-y-4" onSubmit={submit}>
        <ProductSelect
          products={props.products}
          selectedProductId={props.selectedProductId}
          onProductChange={props.onProductChange}
        />
        <WarehouseSelect
          warehouses={props.warehouses}
          selectedWarehouseId={props.selectedWarehouseId}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span>Quantity received</span>
            <Input name="quantity" type="number" min="1" step="1" required />
          </label>
          <label className="space-y-1 text-sm">
            <span>Unit cost</span>
            <Input
              name="unitCost"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              required
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span>Reference</span>
            <Input
              name="referenceNumber"
              placeholder="e.g. RCV-2026-001"
              required
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>Batch number (optional)</span>
            <Input name="batchNumber" />
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span>Notes</span>
          <Input name="notes" />
        </label>
        <SubmitError error={mutation.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={props.onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={mutation.isPending || props.productsLoading}
          >
            {mutation.isPending ? "Posting…" : "Post receipt"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

function AdjustStockForm(props: StockFormProps) {
  const mutation = useAdjustStock();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const productId = Number(form.get("productId"));
    const product = props.products.find((item) => item.id === productId);
    const variantId = String(form.get("variantId") || "");
    const quantity = Number(form.get("quantity"));
    const referenceNumber = String(form.get("referenceNumber") || "").trim();
    if (
      !product ||
      !referenceNumber ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    )
      return;
    mutation.mutate(
      {
        productId,
        variantId: variantId ? Number(variantId) : null,
        warehouseId: Number(form.get("warehouseId")),
        difference: form.get("direction") === "decrease" ? -quantity : quantity,
        unitCost: Number(form.get("unitCost") || 0),
        referenceNumber,
        idempotencyKey: `adjust-${crypto.randomUUID()}`,
        reason: String(form.get("reason") || "Other"),
        notes: String(form.get("notes") || ""),
      },
      { onSuccess: props.onClose },
    );
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Adjust stock</DialogTitle>
        <DialogDescription>
          Record a documented increase or decrease. Decreases cannot exceed
          available stock.
        </DialogDescription>
      </DialogHeader>
      <ProductsError error={props.productsError} />
      <form className="space-y-4" onSubmit={submit}>
        <ProductSelect
          products={props.products}
          selectedProductId={props.selectedProductId}
          onProductChange={props.onProductChange}
        />
        <WarehouseSelect
          warehouses={props.warehouses}
          selectedWarehouseId={props.selectedWarehouseId}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1 text-sm">
            <span>Adjustment</span>
            <select
              className="h-10 w-full rounded-md border bg-background px-3"
              name="direction"
              defaultValue="increase"
            >
              <option value="increase">Increase</option>
              <option value="decrease">Decrease</option>
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span>Quantity</span>
            <Input name="quantity" type="number" min="1" step="1" required />
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span>Reason</span>
          <select
            className="h-10 w-full rounded-md border bg-background px-3"
            name="reason"
            defaultValue="Other"
          >
            {[
              "Physical count correction",
              "Damaged goods",
              "Lost goods",
              "Expired goods",
              "Found stock",
              "Other",
            ].map((reason) => (
              <option key={reason}>{reason}</option>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span>Reference</span>
            <Input
              name="referenceNumber"
              placeholder="e.g. ADJ-2026-001"
              required
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>Unit cost (optional)</span>
            <Input
              name="unitCost"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
            />
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span>Notes</span>
          <Input name="notes" />
        </label>
        <SubmitError error={mutation.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={props.onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={mutation.isPending || props.productsLoading}
          >
            {mutation.isPending ? "Posting…" : "Post adjustment"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

function CreateWarehouseForm({ onClose }: { onClose: () => void }) {
  const mutation = useCreateWarehouse();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate(
      {
        code: String(form.get("code") || "").trim(),
        name: String(form.get("name") || "").trim(),
        address: String(form.get("address") || "").trim() || null,
        phone: String(form.get("phone") || "").trim() || null,
        isDefault: form.get("isDefault") === "on",
      },
      { onSuccess: onClose },
    );
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Create warehouse</DialogTitle>
        <DialogDescription>
          Set up a warehouse before posting stock receipts.
        </DialogDescription>
      </DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <label className="block space-y-1 text-sm">
          <span>Code</span>
          <Input name="code" required />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Name</span>
          <Input name="name" required />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Address</span>
          <Input name="address" />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Phone</span>
          <Input name="phone" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input name="isDefault" type="checkbox" /> Set as default warehouse
        </label>
        <SubmitError error={mutation.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : "Create warehouse"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

function EditWarehouseForm({
  warehouse,
  onClose,
}: {
  warehouse: Warehouse;
  onClose: () => void;
}) {
  const mutation = useUpdateWarehouse();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate(
      {
        id: warehouse.id,
        data: {
          name: String(form.get("name") || "").trim(),
          address: String(form.get("address") || "").trim() || null,
          phone: String(form.get("phone") || "").trim() || null,
          isActive: form.get("isActive") === "on",
        },
      },
      { onSuccess: onClose },
    );
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Edit warehouse</DialogTitle>
        <DialogDescription>
          Update warehouse details or deactivate it. Warehouses with history are
          not deleted.
        </DialogDescription>
      </DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <label className="block space-y-1 text-sm">
          <span>Name</span>
          <Input name="name" defaultValue={warehouse.name} required />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Address</span>
          <Input name="address" defaultValue={warehouse.address ?? ""} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Phone</span>
          <Input name="phone" defaultValue={warehouse.phone ?? ""} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            name="isActive"
            type="checkbox"
            defaultChecked={warehouse.isActive}
          />{" "}
          Active
        </label>
        <SubmitError error={mutation.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : "Save changes"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}