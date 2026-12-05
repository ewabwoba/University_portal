import { environment } from '../config/environment';
import { BrowserTokenStore } from '../auth/tokenStorage';
import { FetchHttpClient } from './apiClient';
import { createAuthInterceptor } from './interceptors';

const AUTH_REFRESH_PATH = '/auth/refresh';

/** Composition root for the shared HTTP stack. Features import `httpClient` and `tokenStore` from here. */
export const tokenStore = new BrowserTokenStore();

export const httpClient = new FetchHttpClient(
  environment.apiBaseUrl,
  createAuthInterceptor({ baseUrl: environment.apiBaseUrl, tokens: tokenStore, refreshPath: AUTH_REFRESH_PATH }),
);
