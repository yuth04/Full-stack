export interface Category {
  id: number;
  name: string;
  description?: string | null;
  isActive?: boolean;
  logo?: string | null;
  createdAt?: string;
  updatedAt?: string;
  products?: Array<{ id: number }>;
}

export interface CategoryFormInput {
  name: string;
  description?: string | null;
  isActive: boolean;
  logo?: File | null;
}
