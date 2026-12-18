export interface ProductCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
}

export interface ProductBrand {
  id: number;
  slug: string;
  name: string;
  logoUrl: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  price: string;
  category: ProductCategory;
  brand: ProductBrand | null;
}

export interface ProductsPagination {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface ProductsResponse {
  success: boolean;
  message: string;
  data: Product[];
  pagination: ProductsPagination;
}

export interface ProductsQueryParams {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
  categoryId?: number;
  brandId?: number;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
}
export interface SingleProductResponse {
  success: boolean;
  message: string;
  data: Product;
}
// export interface ProductFilters {
//   search?: string;
//   sort?: string;
//   categoryId?: number;
//   brand?: string;
//   page?: number;
//   limit?: number;
// }
