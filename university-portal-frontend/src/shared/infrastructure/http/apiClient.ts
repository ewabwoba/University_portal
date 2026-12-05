import type { HttpClient, QueryParams, RequestOptions } from '../../application/ports/HttpClient';
import { mapNetworkError, mapProblemDetails } from './apiErrorMapper';
import type { AuthInterceptor } from './interceptors';

const HEADER_IDEMPOTENCY_KEY = 'Idempotency-Key';
const HEADER_RETRY_AFTER = 'Retry-After';
const ACCEPT_JSON = 'application/json';
const ACCEPT_ANY = '*/*';
const HTTP_UNAUTHORIZED = 401;
const HTTP_NO_CONTENT = 204;

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const url = new URL(`${baseUrl}${path}`, window.location.origin);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });
  return url.toString();
}

/** fetch-based HttpClient: Bearer auth, one automatic refresh on 401, problem-details errors. */
export class FetchHttpClient implements HttpClient {
  constructor(
    private readonly baseUrl: string,
    private readonly auth: AuthInterceptor,
  ) {}

  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.send<T>('GET', path, undefined, options);
  }
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.send<T>('POST', path, body, options);
  }
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.send<T>('PUT', path, body, options);
  }
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.send<T>('PATCH', path, body, options);
  }
  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.send<T>('DELETE', path, undefined, options);
  }

  async getBlob(path: string, options: RequestOptions = {}): Promise<Blob> {
    const response = await this.exchange('GET', path, undefined, options, ACCEPT_ANY);
    if (response.ok) return response.blob();
    return this.fail(response);
  }

  private async send<T>(method: Method, path: string, body: unknown, options: RequestOptions = {}): Promise<T> {
    return this.parse<T>(await this.exchange(method, path, body, options, ACCEPT_JSON));
  }

  /** One logical request: dispatch, and on 401 refresh the session once and retry with the same idempotency key. */
  private async exchange(method: Method, path: string, body: unknown, options: RequestOptions, accept: string): Promise<Response> {
    // One idempotency key per logical request so a retry after refresh is not applied twice.
    const idempotencyKey = options.idempotent ? crypto.randomUUID() : undefined;
    let response = await this.dispatch(method, path, body, options, idempotencyKey, accept);
    if (response.status === HTTP_UNAUTHORIZED && !options.skipAuth && (await this.auth.refresh())) {
      response = await this.dispatch(method, path, body, options, idempotencyKey, accept);
    }
    return response;
  }

  private async dispatch(
    method: Method,
    path: string,
    body: unknown,
    options: RequestOptions,
    idempotencyKey: string | undefined,
    accept: string,
  ): Promise<Response> {
    const headers = new Headers({ Accept: accept });
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    if (idempotencyKey) headers.set(HEADER_IDEMPOTENCY_KEY, idempotencyKey);
    if (!options.skipAuth) this.auth.authorize(headers);
    try {
      return await fetch(buildUrl(this.baseUrl, path, options.query), {
        method,
        headers,
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        ...(options.signal ? { signal: options.signal } : {}),
      });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
      throw mapNetworkError();
    }
  }

  private async parse<T>(response: Response): Promise<T> {
    if (response.ok) {
      if (response.status === HTTP_NO_CONTENT) return undefined as T;
      const text = await response.text();
      return (text === '' ? undefined : JSON.parse(text)) as T;
    }
    return this.fail(response);
  }

  private async fail(response: Response): Promise<never> {
    const body: unknown = await response.json().catch(() => undefined);
    throw mapProblemDetails(response.status, body, response.headers.get(HEADER_RETRY_AFTER));
  }
}
