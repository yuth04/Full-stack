export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
}

export interface Brand {
  id: number;
  slug: string;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
}
