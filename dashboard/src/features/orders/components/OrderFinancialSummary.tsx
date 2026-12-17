import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { Order } from "../types/order";

const paymentAmountUsd = (amount: string, currency: string, rate: string | null) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return 0;
  if (currency === "USD") return value;
  const exchangeRate = Number(rate);
  return exchangeRate > 0 ? value / exchangeRate : 0;
};

interface OrderFinancialSummaryProps {
  order: Order;
  canReadPayments: boolean;
}

export function OrderFinancialSummary({
  order,
  canReadPayments,
}: OrderFinancialSummaryProps) {
  const totals = order.totals;
  const paid = (order.payments ?? []).reduce((sum, payment) => {
    if (payment.status !== "completed") return sum;
    const amount = paymentAmountUsd(
      payment.amount,
      payment.currency,
      payment.exchangeRate,
    );
    return sum + (payment.paymentType === "refund" ? -amount : amount);
  }, 0);
  const total = Number(totals?.totalAmount ?? 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Financial summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <SummaryLine label="Subtotal" value={formatCurrency(totals?.subtotal ?? 0)} />
        <SummaryLine label="Discount" value={`-${formatCurrency(totals?.discountAmount ?? 0)}`} />
        <SummaryLine label="Tax" value={formatCurrency(totals?.taxAmount ?? 0)} />
        <SummaryLine label="Shipping" value={formatCurrency(totals?.shippingFee ?? 0)} />
        <SummaryLine label="Total" value={formatCurrency(total)} strong />
        {canReadPayments ? (
          <>
            <SummaryLine label="Amount paid" value={formatCurrency(paid)} />
            <SummaryLine
              label="Outstanding"
              value={formatCurrency(Math.max(total - paid, 0))}
              strong
            />
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            Payment totals are hidden because your role does not have payment-read access.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function SummaryLine({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "border-t pt-3 font-semibold" : ""}`}>
      <span className={strong ? "" : "text-muted-foreground"}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
