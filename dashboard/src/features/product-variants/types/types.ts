export interface ProductVariant {
  id: number;
  productId: number;
  variantName: string;
  sku: string | null;
  costPrice?: string | number;
  sellingPrice: string | number;
  availableStock?: number | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  product?: {
    id: number;
    productName: string;
    description: string | null;
    price: string;
    image: string | null;
    isActive: boolean;
  };
}

export interface ProductVariantInput {
  id?: number;
  variantName: string;
  sku?: string | null;
  costPrice: number;
  sellingPrice: number;
  isActive: boolean;
}
