export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface Pagination {
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
  has_next_page: boolean;
  has_previous_page: boolean;
}

export interface PaginatedResponse<T> {
  success: true;
  message: string;
  data: T[];
  pagination: Pagination;
}
