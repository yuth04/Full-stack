"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type { Order } from "../types/order";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

export const orderColumns: ColumnDef<Order>[] = [
  {
    accessorKey: "orderNumber",
    header: "Order",
    cell: ({ row }) => (
      <Button
        variant="link"
        className="h-auto p-0 font-medium"
        nativeButton={false}
        render={<Link href={`/orders/${row.original.id}`} />}
      >
        {row.original.orderNumber}
      </Button>
    ),
  },
  {
    id: "customer",
    header: "Customer",
    accessorFn: (row) =>
      row.customer
        ? `${row.customer.firstName} ${row.customer.lastName}`
        : "Walk-in",
    cell: ({ row }) => {
      const customer = row.original.customer;
      return customer
        ? `${customer.firstName} ${customer.lastName}`
        : "Walk-in";
    },
  },
  {
    accessorKey: "orderType",
    header: "Type",
    cell: ({ row }) => (
      <span className="capitalize">{row.original.orderType}</span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Order date",
    cell: ({ row }) => (
      <time className="text-sm text-muted-foreground">
        {row.original.createdAt}
      </time>
    ),
  },
  {
    id: "total",
    header: () => <span className="block text-right">Total</span>,
    cell: ({ row }) => (
      <span className="block text-right font-medium">
        {formatCurrency(row.original.totals?.totalAmount ?? 0)}
      </span>
    ),
  },
  {
    accessorKey: "paymentStatus",
    header: "Payment",
    cell: ({ row }) => (
      <PaymentStatusBadge status={row.original.paymentStatus} />
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
  },
];
