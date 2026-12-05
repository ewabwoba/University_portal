import type { TokenPair, TokenStore } from '../../application/ports/TokenStore';

const REFRESH_TOKEN_KEY = 'portal.refreshToken';

function safe<T>(action: () => T, fallback: T): T {
  try {
    return action();
  } catch {
    return fallback;
  }
}

/**
 * Access token: memory only. Refresh token: localStorage when "Remember me" is
 * chosen, otherwise sessionStorage.
 *
 * TECH DEBT: the backend returns the refresh token in the response body, so it must be
 * script-readable. Moving it to an httpOnly cookie (backend change) would remove the XSS exposure.
 */
export class BrowserTokenStore implements TokenStore {
  private accessToken: string | null = null;

  getAccessToken(): string | null {
    return this.accessToken;
  }

  getRefreshToken(): string | null {
    return safe(
      () => sessionStorage.getItem(REFRESH_TOKEN_KEY) ?? localStorage.getItem(REFRESH_TOKEN_KEY),
      null,
    );
  }

  save(tokens: TokenPair, remember: boolean): void {
    this.clear();
    this.accessToken = tokens.accessToken;
    const storage = remember ? localStorage : sessionStorage;
    safe(() => storage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken), undefined);
  }

  rotate(tokens: TokenPair): void {
    const remember = safe(() => localStorage.getItem(REFRESH_TOKEN_KEY) !== null, false);
    this.save(tokens, remember);
  }

  clear(): void {
    this.accessToken = null;
    safe(() => sessionStorage.removeItem(REFRESH_TOKEN_KEY), undefined);
    safe(() => localStorage.removeItem(REFRESH_TOKEN_KEY), undefined);
  }
}
