import type { PaymentCurrency, PaymentMethod } from "@/features/pos/types/pos";
import type { Pagination } from "@/types/api";

export type OrderType = "pos" | "online";
export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";
export type OrderPaymentStatus =
  | "unpaid"
  | "partially_paid"
  | "paid"
  | "refunded"
  | "partially_refunded";

export interface OrderPerson {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface OrderTotal {
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  shippingFee: string;
  totalAmount: string;
  currency: "USD";
}

export interface OrderItem {
  id: number;
  productId: number;
  variantId: number | null;
  productName: string;
  sku: string | null;
  variantName: string | null;
  quantity: number;
  unitPrice: string;
  discountAmount: string;
  taxAmount: string;
  subtotal: string;
  total: string;
}

export interface OrderAddress {
  addressType: "billing" | "shipping";
  recipientName: string;
  phone: string | null;
  address: string;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  deliveryNotes: string | null;
}

export interface OrderPayment {
  id: number;
  paymentMethod: PaymentMethod;
  paymentType: "payment" | "refund";
  amount: string;
  currency: PaymentCurrency;
  exchangeRate: string | null;
  cashTendered: string | null;
  changeAmount: string;
  referenceNumber: string | null;
  status: "pending" | "completed" | "failed" | "cancelled" | "refunded";
  paidAt: string | null;
  createdAt: string;
  receiver?: OrderPerson | null;
}

export interface Order {
  id: number;
  orderNumber: string;
  orderType: OrderType;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  notes: string | null;
  createdAt: string;
  customer: OrderPerson | null;
  cashier: OrderPerson | null;
  warehouse: { id: number; code: string; name: string } | null;
  totals: OrderTotal | null;
  items?: OrderItem[];
  addresses?: OrderAddress[];
  payments?: OrderPayment[];
}

export interface OrderListResponse {
  success: true;
  message: string;
  data: Order[];
  pagination: Pagination;
}

export interface OrderFilters {
  page: number;
  limit: number;
  search: string;
  orderType: string;
  status: string;
  paymentStatus: string;
  from: string;
  to: string;
}
