export interface StoreSettings {
  name: string;
  legalName?: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  country?: string;
  currency: "USD" | "KHR";
  timezone: string;
  taxRate: number; 
  taxIncluded: boolean;
  receiptHeader?: string;
  receiptFooter?: string;
  logo?: string;
  invoicePrefix: string;
}