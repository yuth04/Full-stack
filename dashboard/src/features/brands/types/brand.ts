export interface Brand {
  id: number;
  name: string;
  slug?: string;
  logo?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  products?: Array<{ id: number }>;
}

export interface BrandFormInput {
  name: string;
  isActive: boolean;
  logo?: File | null;
}
