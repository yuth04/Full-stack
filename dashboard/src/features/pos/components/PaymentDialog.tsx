"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import type {
  PaymentCurrency,
  PaymentMethod,
  PosPaymentInput,
} from "../types/pos";

interface PaymentDraft extends PosPaymentInput {
  localId: string;
}

interface PaymentDialogProps {
  open: boolean;
  total: number;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (payments: PosPaymentInput[]) => void;
}

const isPaymentMethod = (value: string): value is PaymentMethod =>
  ["cash", "qr", "bank_transfer", "card", "other"].includes(value);
const isCurrency = (value: string): value is PaymentCurrency =>
  value === "USD" || value === "KHR";

const createCashDraft = (total: number): PaymentDraft => ({
  localId: crypto.randomUUID(),
  paymentMethod: "cash",
  amount: total.toFixed(2),
  currency: "USD",
  cashTendered: total.toFixed(2),
});

const toUsd = (payment: PaymentDraft) => {
  const amount = Number(payment.amount);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (payment.currency === "USD") return Math.round(amount * 100) / 100;
  const rate = Number(payment.exchangeRate);
  return Number.isFinite(rate) && rate > 0
    ? Math.round((amount / rate) * 100) / 100
    : 0;
};

export function PaymentDialog({
  open,
  total,
  isPending,
  onOpenChange,
  onConfirm,
}: PaymentDialogProps) {
  const [payments, setPayments] = React.useState<PaymentDraft[]>(
    () => [createCashDraft(total)],
  );
  const [error, setError] = React.useState("");

  const changePayment = (
    localId: string,
    patch: Partial<PaymentDraft>,
  ) => {
    setPayments((current) =>
      current.map((payment) =>
        payment.localId === localId ? { ...payment, ...patch } : payment,
      ),
    );
    setError("");
  };

  const addPayment = () => {
    setPayments((current) => [
      ...current,
      {
        localId: crypto.randomUUID(),
        paymentMethod: "cash",
        amount: "",
        currency: "USD",
        cashTendered: "",
      },
    ]);
  };

  const removePayment = (localId: string) => {
    setPayments((current) => current.filter((payment) => payment.localId !== localId));
  };

  const paidUsd = payments.reduce((sum, payment) => sum + toUsd(payment), 0);
  const cashChange = payments.reduce((sum, payment) => {
    if (payment.paymentMethod !== "cash") return sum;
    const change = Number(payment.cashTendered) - Number(payment.amount);
    return sum + (Number.isFinite(change) && change > 0
      ? payment.currency === "KHR" && Number(payment.exchangeRate) > 0
        ? change / Number(payment.exchangeRate)
        : payment.currency === "USD" ? change : 0
      : 0);
  }, 0);
  const cashReceivedUsd = payments.reduce(
    (sum, payment) =>
      payment.paymentMethod === "cash" ? sum + toUsd(payment) : sum,
    0,
  );

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = payments.map((payment) => ({
      paymentMethod: payment.paymentMethod,
      amount: payment.amount,
      currency: payment.currency,
      ...(payment.exchangeRate !== undefined
        ? { exchangeRate: payment.exchangeRate }
        : {}),
      ...(payment.cashTendered !== undefined
        ? { cashTendered: payment.cashTendered }
        : {}),
      ...(payment.referenceNumber !== undefined
        ? { referenceNumber: payment.referenceNumber }
        : {}),
      ...(payment.notes !== undefined ? { notes: payment.notes } : {}),
    }));
    if (!normalized.length || normalized.some((payment) =>
      !Number.isFinite(Number(payment.amount)) || Number(payment.amount) <= 0)) {
      setError("Enter a positive amount for each payment.");
      return;
    }
    if (normalized.some((payment) =>
      payment.currency === "KHR" &&
      (!Number.isFinite(Number(payment.exchangeRate)) ||
        Number(payment.exchangeRate) <= 0))) {
      setError("Enter the KHR-per-USD exchange rate for each KHR payment.");
      return;
    }
    if (normalized.some((payment) =>
      payment.paymentMethod === "cash" &&
      (!Number.isFinite(Number(payment.cashTendered)) ||
        Number(payment.cashTendered) < Number(payment.amount)))) {
      setError("Cash tender must be at least the payment amount.");
      return;
    }
    if (Math.round(paidUsd * 100) > Math.round(total * 100)) {
      setError("Payment amounts cannot exceed the order total.");
      return;
    }

    onConfirm(normalized);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending && !nextOpen) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Payment</DialogTitle>
          <DialogDescription>
            Payments in cash are recorded as received. Other methods remain pending until an authorized user confirms them.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={submit}>
          <div className="space-y-4">
            {payments.map((payment, index) => (
              <div key={payment.localId} className="space-y-3 rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Payment {index + 1}</p>
                  {payments.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove payment ${index + 1}`}
                      onClick={() => removePayment(payment.localId)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Method</Label>
                    <Select
                      value={payment.paymentMethod}
                      onValueChange={(value) => {
                        if (!value || !isPaymentMethod(value)) return;
                        changePayment(payment.localId, {
                          paymentMethod: value,
                          cashTendered: value === "cash"
                            ? payment.cashTendered ?? payment.amount
                            : undefined,
                        });
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="qr">QR payment</SelectItem>
                        <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select
                      value={payment.currency}
                      onValueChange={(value) => {
                        if (!value || !isCurrency(value)) return;
                        changePayment(payment.localId, {
                          currency: value,
                          exchangeRate: value === "KHR"
                            ? payment.exchangeRate ?? ""
                            : undefined,
                        });
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="KHR">KHR</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Payment amount ({payment.currency})</Label>
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={payment.amount}
                      onChange={(event) => {
                        const nextAmount = event.target.value;
                        changePayment(payment.localId, {
                          amount: nextAmount,
                          ...(payment.paymentMethod === "cash" &&
                          payment.cashTendered === payment.amount
                            ? { cashTendered: nextAmount }
                            : {}),
                        });
                      }}
                    />
                  </div>
                  {payment.currency === "KHR" && (
                    <div className="space-y-2">
                      <Label>KHR per 1 USD</Label>
                      <Input
                        type="number"
                        min="0.000001"
                        step="0.000001"
                        value={payment.exchangeRate ?? ""}
                        onChange={(event) =>
                          changePayment(payment.localId, {
                            exchangeRate: event.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                  {payment.paymentMethod === "cash" && (
                    <div className="space-y-2">
                      <Label>Cash tendered ({payment.currency})</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={payment.cashTendered ?? ""}
                        onChange={(event) =>
                          changePayment(payment.localId, {
                            cashTendered: event.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                  {payment.paymentMethod !== "cash" && (
                    <div className="space-y-2">
                      <Label>Reference number (optional)</Label>
                      <Input
                        value={payment.referenceNumber ?? ""}
                        onChange={(event) =>
                          changePayment(payment.localId, {
                            referenceNumber: event.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" onClick={addPayment}>
            <Plus className="mr-2 size-4" />
            Add split payment
          </Button>
          <div className="space-y-2 rounded-lg bg-muted/50 p-4 text-sm">
            <div className="flex justify-between">
              <span>Order total (USD)</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment entered (USD equivalent)</span>
              <span>{formatCurrency(paidUsd)}</span>
            </div>
            <div className="flex justify-between">
              <span>Cash received (USD equivalent)</span>
              <span>{formatCurrency(cashReceivedUsd)}</span>
            </div>
            <div className="flex justify-between">
              <span>Change (USD equivalent)</span>
              <span>{formatCurrency(cashChange)}</span>
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || total <= 0}>
              {isPending ? "Submitting…" : "Create order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
