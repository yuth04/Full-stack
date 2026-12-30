"use client";

import * as React from "react";
import { Banknote, CreditCard, Wallet } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/utils";
import type { PosPaymentInput, PaymentMethod } from "../types/pos";

interface PaymentDialogProps {
  open: boolean;
  total: number;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (payments: PosPaymentInput[]) => void;
}

// KHQR ("qr") is intentionally omitted until integration is wired up.
const METHODS: { value: PaymentMethod; label: string; icon: React.ReactNode }[] = [
  { value: "cash", label: "Cash", icon: <Banknote className="size-4" /> },
  { value: "card", label: "Card", icon: <CreditCard className="size-4" /> },
  { value: "bank_transfer", label: "Bank transfer", icon: <Wallet className="size-4" /> },
  { value: "other", label: "Other", icon: <Wallet className="size-4" /> },
];

export function PaymentDialog({
  open,
  total,
  isPending,
  onOpenChange,
  onConfirm,
}: PaymentDialogProps) {
  const [method, setMethod] = React.useState<PaymentMethod>("cash");
  const [amount, setAmount] = React.useState(total.toFixed(2));
  const [tendered, setTendered] = React.useState(total.toFixed(2));
  const [reference, setReference] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setMethod("cash");
      setAmount(total.toFixed(2));
      setTendered(total.toFixed(2));
      setReference("");
    }
  }, [open, total]);

  const numericAmount = Math.max(0, Number(amount) || 0);
  const numericTendered = Math.max(0, Number(tendered) || 0);
  const change =
    method === "cash" ? Math.max(0, numericTendered - numericAmount) : 0;

  const overTotal = numericAmount > total + 0.005;
  const cashShort =
    method === "cash" && numericTendered + 0.005 < numericAmount;
  const amountPositive = numericAmount > 0;
  const valid = amountPositive && !overTotal && !cashShort;

  const handleConfirm = () => {
    if (!valid) return;
    onConfirm([
      {
        paymentMethod: method,
        amount: numericAmount.toFixed(2),
        currency: "USD",
        ...(method === "cash"
          ? { cashTendered: numericTendered.toFixed(2) }
          : {}),
        ...(reference.trim() ? { referenceNumber: reference.trim() } : {}),
      },
    ]);
  };

  const selectMethod = (next: PaymentMethod) => {
    setMethod(next);
    setReference("");
    if (next === "cash") {
      setTendered(numericAmount.toFixed(2));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Take payment</DialogTitle>
          <DialogDescription>
            Amount due:{" "}
            <span className="font-semibold text-foreground">
              {formatCurrency(total)}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Payment method</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {METHODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => selectMethod(m.value)}
                  className={`flex flex-col items-center gap-1 rounded-lg border p-2.5 text-xs font-medium transition-colors ${
                    method === m.value
                      ? "border-primary bg-primary/5 text-primary"
                      : "hover:bg-muted"
                  }`}
                >
                  {m.icon}
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="pay-amount">Amount (USD)</Label>
              <Input
                id="pay-amount"
                type="number"
                step="0.01"
                min={0}
                max={total}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="tabular-nums"
              />
              {overTotal && (
                <p className="text-[11px] text-destructive">
                  Amount cannot exceed the order total.
                </p>
              )}
            </div>

            {method === "cash" ? (
              <div className="space-y-1.5">
                <Label htmlFor="pay-tendered">Cash tendered</Label>
                <Input
                  id="pay-tendered"
                  type="number"
                  step="0.01"
                  min={0}
                  value={tendered}
                  onChange={(e) => setTendered(e.target.value)}
                  className="tabular-nums"
                />
                {cashShort && (
                  <p className="text-[11px] text-destructive">
                    Cash tendered is less than the payment amount.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="pay-ref">Reference</Label>
                <Input
                  id="pay-ref"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            )}
          </div>

          {method === "cash" && (
            <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Change due</span>
              <span className="font-semibold tabular-nums">
                {formatCurrency(change)}
              </span>
            </div>
          )}

          {!amountPositive && (
            <p className="text-[11px] text-destructive">
              Amount must be greater than zero.
            </p>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!valid || isPending} onClick={handleConfirm}>
            {isPending
              ? "Processing…"
              : `Confirm ${formatCurrency(numericAmount)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}