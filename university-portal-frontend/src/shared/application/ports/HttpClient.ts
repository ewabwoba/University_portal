export type QueryParams = Readonly<Record<string, string | number | boolean | undefined>>;

export interface RequestOptions {
  readonly query?: QueryParams;
  /** Adds an Idempotency-Key header (required by the backend's @Idempotent routes). */
  readonly idempotent?: boolean;
  /** Skip the Authorization header and the 401-refresh flow (login, refresh, logout). */
  readonly skipAuth?: boolean;
  readonly signal?: AbortSignal;
}

/** Transport abstraction. Features depend on this port, never on fetch directly. */
export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  delete<T>(path: string, options?: RequestOptions): Promise<T>;
  /** Authenticated GET of a binary response (for example a PDF), with the same refresh-on-401 flow as JSON calls. */
  getBlob(path: string, options?: RequestOptions): Promise<Blob>;
}
