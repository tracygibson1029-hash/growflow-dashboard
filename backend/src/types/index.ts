// Backend-specific types can be added here as needed.
// Shared types are co-located with their query/services modules.

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}