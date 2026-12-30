import { Pagination } from "@/types/api";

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
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message?: string;
  data: {
    items: T[];
    pagination: Pagination;
  };
}