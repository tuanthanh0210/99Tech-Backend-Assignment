export interface UserSearchOptions {
  page: number;
  limit: number;
  search?: string;
  status?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}
