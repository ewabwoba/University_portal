/** Mirrors the backend `Paginated<T>` envelope returned by every list endpoint. */
export interface Paginated<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

export interface PageQuery {
  readonly page?: number;
  readonly limit?: number;
}
