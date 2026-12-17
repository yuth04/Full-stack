"use client";

import * as React from "react";
import { useAddOrderPayment } from "../hooks/useOrders";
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
import type {
  PaymentCurrency,
  PaymentMethod,
  PosPaymentInput,
} from "@/features/pos/types/pos";

interface RecordPaymentDialogProps {
  orderId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const isPaymentMethod = (value: string): value is PaymentMethod =>
  ["cash", "qr", "bank_transfer", "card", "other"].includes(value);
const isCurrency = (value: string): value is PaymentCurrency =>
  value === "USD" || value === "KHR";

export function RecordPaymentDialog({
  orderId,
  open,
  onOpenChange,
}: RecordPaymentDialogProps) {
  const mutation = useAddOrderPayment(orderId);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("cash");
  const [currency, setCurrency] = React.useState<PaymentCurrency>("USD");
  const [amount, setAmount] = React.useState("");
  const [exchangeRate, setExchangeRate] = React.useState("");
  const [cashTendered, setCashTendered] = React.useState("");
  const [referenceNumber, setReferenceNumber] = React.useState("");
  const idempotencyKey = React.useRef<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (mutation.isPending && !nextOpen) return;
    if (!nextOpen) {
      setPaymentMethod("cash");
      setCurrency("USD");
      setAmount("");
      setExchangeRate("");
      setCashTendered("");
      setReferenceNumber("");
      idempotencyKey.current = null;
      mutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payment: PosPaymentInput = {
      paymentMethod,
      currency,
      amount,
      ...(currency === "KHR" ? { exchangeRate } : {}),
      ...(paymentMethod === "cash" ? { cashTendered } : {}),
      ...(paymentMethod !== "cash" && referenceNumber.trim()
        ? { referenceNumber: referenceNumber.trim() }
        : {}),
    };
    idempotencyKey.current ??= crypto.randomUUID();
    mutation.mutate(
      { payment, idempotencyKey: idempotencyKey.current },
      {
        onSuccess: () => {
          idempotencyKey.current = null;
          handleOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            Cash is recorded as received. QR, card, bank transfer, and other payments remain pending until confirmed by an authorized user.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label>Payment method</Label>
            <Select
              value={paymentMethod}
              onValueChange={(value) => {
                if (value && isPaymentMethod(value)) setPaymentMethod(value);
              }}
            >
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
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
              value={currency}
              onValueChange={(value) => {
                if (value && isCurrency(value)) setCurrency(value);
              }}
            >
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="KHR">KHR</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Amount ({currency})</Label>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              required
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>
          {currency === "KHR" && (
            <div className="space-y-2">
              <Label>KHR per 1 USD</Label>
              <Input
                type="number"
                min="0.000001"
                step="0.000001"
                value={exchangeRate}
                required
                onChange={(event) => setExchangeRate(event.target.value)}
              />
            </div>
          )}
          {paymentMethod === "cash" ? (
            <div className="space-y-2">
              <Label>Cash tendered ({currency})</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={cashTendered}
                required
                onChange={(event) => setCashTendered(event.target.value)}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Reference number (optional)</Label>
              <Input
                value={referenceNumber}
                onChange={(event) => setReferenceNumber(event.target.value)}
              />
            </div>
          )}
          {mutation.isError && (
            <p className="text-sm text-destructive">{mutation.error.message}</p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Recording…" : "Record payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
