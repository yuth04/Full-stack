export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  last_page: number;
  totalPages: number;
  // Aliases used by some pages
  current_page?: number;
  per_page?: number;
  has_previous_page?: boolean;
  has_next_page?: boolean;
}

export interface PaginatedResponse<T> {
  success: true;
  message?: string;
  data: T[];
  pagination: Pagination;
}
