import type { Pagination } from "@/types/api";

export type PaymentMethod = "cash" | "qr" | "bank_transfer" | "card" | "other";

export type PaymentCurrency = "USD" | "KHR";

export interface PosCategory {
  id: number;
  name: string;
}

export interface PosLocation {
  id: number;
  code: string;
  name: string;
}

export interface PosWarehouse {
  id: number;
  code: string;
  name: string;
  isDefault: boolean;
  locations: PosLocation[];
}

export interface PosCatalogItem {
  productId: number;
  productName: string;
  description: string | null;
  image: string | null;
  category: PosCategory | null;
  variantId: number | null;
  variantName: string | null;
  sku: string | null;
  price: string;
  availableStock: number;
}

export interface PosCatalogResponse {
  success: true;
  message: string;
  warehouse: Pick<PosWarehouse, "id" | "code" | "name">;
  locationId: number | null;
  categories: PosCategory[];
  data: PosCatalogItem[];
  pagination: Pagination;
}

export interface PosCustomer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface PosPaymentInput {
  paymentMethod: PaymentMethod;
  amount: string;
  currency: PaymentCurrency;
  exchangeRate?: string;
  cashTendered?: string;
  referenceNumber?: string;
  notes?: string;
}
export interface PosCheckoutInput {
  warehouseId: number;
  locationId: number | null;
  items: Array<{
    productId: number;
    variantId: number | null;
    quantity: number;
    discountAmount: string;
  }>;
  payments: PosPaymentInput[];
  notes?: string;
}

// export interface PosCheckoutInput {
//   warehouseId: number;
//   locationId: number | null;
//   customerId: number | null;
//   items: Array<{
//     productId: number;
//     variantId: number | null;
//     quantity: number;
//     discountAmount: string;
//   }>;
//   payments: PosPaymentInput[];
//   notes?: string;
// }
