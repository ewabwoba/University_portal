import type { TokenStore } from '../../application/ports/TokenStore';
import { sessionEvents } from '../auth/sessionEvents';

export interface AuthInterceptor {
  /** Adds the Bearer header when an access token exists. */
  authorize(headers: Headers): void;
  /** Tries to obtain a new access token. Concurrent callers share one refresh request. */
  refresh(): Promise<boolean>;
}

interface AuthInterceptorDeps {
  readonly baseUrl: string;
  readonly tokens: TokenStore;
  /** Backend path used to rotate tokens. */
  readonly refreshPath: string;
}

interface RefreshResponse {
  readonly accessToken: string;
  readonly refreshToken: string;
}

const isRefreshResponse = (value: unknown): value is RefreshResponse =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as RefreshResponse).accessToken === 'string' &&
  typeof (value as RefreshResponse).refreshToken === 'string';

export function createAuthInterceptor(deps: AuthInterceptorDeps): AuthInterceptor {
  let inFlight: Promise<boolean> | null = null;

  async function doRefresh(): Promise<boolean> {
    const refreshToken = deps.tokens.getRefreshToken();
    if (!refreshToken) return false;
    try {
      const response = await fetch(`${deps.baseUrl}${deps.refreshPath}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!response.ok) return false;
      const body: unknown = await response.json();
      if (!isRefreshResponse(body)) return false;
      deps.tokens.rotate({ accessToken: body.accessToken, refreshToken: body.refreshToken });
      return true;
    } catch {
      return false;
    }
  }

  return {
    authorize(headers) {
      const token = deps.tokens.getAccessToken();
      if (token) headers.set('Authorization', `Bearer ${token}`);
    },
    async refresh() {
      inFlight ??= doRefresh().finally(() => {
        inFlight = null;
      });
      const ok = await inFlight;
      if (!ok) {
        deps.tokens.clear();
        sessionEvents.emitExpired();
      }
      return ok;
    },
  };
}
