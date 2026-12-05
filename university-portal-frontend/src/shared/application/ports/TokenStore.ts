export interface TokenPair {
  readonly accessToken: string;
  readonly refreshToken: string;
}

/** Where the current session's tokens live. Implemented in shared/infrastructure/auth. */
export interface TokenStore {
  getAccessToken(): string | null;
  getRefreshToken(): string | null;
  /** Store a fresh login. `remember` decides whether it survives a browser restart. */
  save(tokens: TokenPair, remember: boolean): void;
  /** Replace tokens after a refresh, keeping the original persistence choice. */
  rotate(tokens: TokenPair): void;
  clear(): void;
}
