import type { HttpClient } from '../../../../shared/application/ports/HttpClient';

/** Wire formats of the backend auth endpoints (see /docs). */
export interface TokenResponseDto {
  readonly accessToken: string;
  readonly tokenType: 'Bearer';
  readonly expiresIn: number;
  readonly refreshToken: string;
}

export interface MeResponseDto {
  readonly id: string;
  readonly email: string;
  readonly roles: readonly string[];
  readonly permissions: readonly string[];
}

export interface AuthApi {
  login(email: string, password: string): Promise<TokenResponseDto>;
  logout(refreshToken: string): Promise<void>;
  me(): Promise<MeResponseDto>;
}

export function createAuthApi(http: HttpClient): AuthApi {
  return {
    login: (email, password) => http.post<TokenResponseDto>('/auth/login', { email, password }, { skipAuth: true }),
    logout: (refreshToken) => http.post<void>('/auth/logout', { refreshToken }, { skipAuth: true }),
    me: () => http.get<MeResponseDto>('/auth/me'),
  };
}
